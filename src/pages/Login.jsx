import { useState } from 'react';
import { useNavigate, Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { isDemoMode } from '../api.js';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const entrar = async (e) => {
    e.preventDefault();
    setErro(''); setCarregando(true);
    try {
      const usuario = await login(email, senha);
      navigate(usuario?.trocarSenha ? '/trocar-senha' : '/');
    } catch (err) {
      setErro(err.response?.data?.error || err.message || 'Erro ao entrar. Verifique o backend.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1><span>Constru-ERP</span></h1>
        <p className="sub">Gestão essencial de obras — faça login para continuar. Acesso demo: demo@construcerp.local / demo</p>
        <form onSubmit={entrar}>
          <div className="campo">
            <label>E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="campo">
            <label>Senha</label>
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          </div>
          {erro && <div className="erro">{erro}</div>}
          <button className="btn btn-primario" style={{ marginTop: 8 }} disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        {isDemoMode && (
          <button type="button" className="btn btn-linha" style={{ marginTop: 12, width: '100%' }} disabled={carregando}
            onClick={async () => { setErro(''); setCarregando(true); try { await login('demo@construcerp.local', 'demo'); navigate('/'); } catch { setErro('Não foi possível abrir a demonstração.'); } finally { setCarregando(false); } }}>
            Entrar na demonstração
          </button>
        )}
        {location.state?.mensagem && <div className="sucesso">{location.state.mensagem}</div>}
        <p className="sub"><Link to="/esqueci-senha">Esqueci minha senha</Link></p>
      </div>
    </div>
  );
}
