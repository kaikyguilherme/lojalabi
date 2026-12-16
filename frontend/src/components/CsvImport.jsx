import { useState } from 'react';
import api from '../api';

const TEMPLATE =
  'nome,descricao,categoria,preco,tamanhos\n' +
  'Conjunto Rosé Renda,Conjunto de renda com bojo,Conjuntos,"129,90",P M G\n' +
  'Calcinha Algodão,Calcinha confortável,Calcinhas,"29,90",P M G GG\n';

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
      <h2>Importar peças por CSV</h2>
      <p className="muted">
        No Google Planilhas: <em>Arquivo → Fazer download → Valores separados por vírgula (.csv)</em>.
        Colunas: <code>nome, descricao, categoria, preco, tamanhos</code>. Tamanhos: <code>P M G</code> ou <code>P/M/G</code>.
        As peças entram <strong>sem foto</strong>; depois é só editar cada uma e enviar a imagem.
      </p>
      <div className="row">
        <input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files[0] || null)} />
        <button className="btn" disabled={!file || loading}>{loading ? 'Importando…' : 'Importar'}</button>
        <button type="button" className="btn outline" onClick={downloadTemplate}>Baixar modelo</button>
      </div>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="import-result">
          <p><strong>{result.imported}</strong> peça(s) importada(s).</p>
          {result.errors?.length > 0 && (
            <ul className="error">
              {result.errors.map((er) => <li key={er.line}>Linha {er.line}: {er.message}</li>)}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}