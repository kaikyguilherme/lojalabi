import { useState } from 'react';
import api from '../api';
import { CATEGORIES } from '../utils/format.js';

const TEMPLATE =
  'nome,descricao,categoria,preco,cor,tamanho,quantidade\n' +
  'Conjunto Rachel,,Conjuntos,"74,90",Vermelho,M,2\n' +
  'Conjunto Rachel,,Conjuntos,"74,90",Branco,GG,1\n' +
  'Body Ousada,,Body,"79,90",Preto,G,3\n';

export default function CsvImport({ onDone }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const downloadTemplate = () => {
    const blob = new Blob(['\uFEFF' + TEMPLATE], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'modelo-produtos.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true); setError(''); setResult(null);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const { data } = await api.post('/products/import', fd);
      setResult(data);
      onDone();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setResult(data);
      else setError(data?.message || 'Erro ao importar o CSV.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="panel" onSubmit={submit}>
      <h2>Importar estoque por CSV</h2>
      <p className="muted">
        No Google Planilhas: <em>Arquivo → Fazer download → Valores separados por vírgula (.csv)</em>.
        Uma linha para cada cor e tamanho, com as colunas{' '}
        <code>nome, categoria, preco, cor, tamanho, quantidade</code> (<code>descricao</code> é opcional).
        Categorias aceitas: <code>{CATEGORIES.join(', ')}</code>.
        Linhas com o mesmo nome viram uma única peça com várias cores e tamanhos.
        Se a peça já existe, o estoque dela é <strong>atualizado</strong> com o da planilha (a foto fica como está).
        Peças novas entram <strong>sem foto</strong>: edite cada uma e envie a imagem.
      </p>
      <div className="row">
        <input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files[0] || null)} />
        <button className="btn" disabled={!file || loading}>{loading ? 'Importando…' : 'Importar'}</button>
        <button type="button" className="btn outline" onClick={downloadTemplate}>Baixar modelo</button>
      </div>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="import-result">
          <p>
            <strong>{result.created}</strong> peça(s) nova(s) e <strong>{result.updated}</strong> atualizada(s).
          </p>
          {result.errors?.length > 0 && (
            <ul className="error">
              {result.errors.map((er, idx) => <li key={idx}>Linha {er.line}: {er.message}</li>)}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
