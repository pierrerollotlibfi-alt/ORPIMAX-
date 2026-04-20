import { useState } from "react";
import { useApp } from "../App";

export default function Login({ onLogin }) {
  var ctx = useApp();
  var [email,   setEmail]   = useState("");
  var [pwd,     setPwd]     = useState("");
  var [pwd2,    setPwd2]    = useState("");
  var [error,   setError]   = useState("");
  var [loading, setLoading] = useState(false);
  var [mode,    setMode]    = useState("login"); // login | create

  // Détecte si l'email correspond à un compte sans mot de passe
  function checkEmail() {
    var e = email.trim().toLowerCase();
    if (!e) { setError("Veuillez saisir votre email"); return; }
    var u = (ctx.users||[]).find(function(u){ return u.email.toLowerCase()===e && u.actif; });
    if (!u) { setError("Email inconnu — vérifiez avec votre manager"); return; }
    if (!u.password) {
      // Compte créé par le manager, pas encore de mot de passe
      setMode("create");
      setError("");
    } else {
      // Compte déjà activé → connexion normale
      setMode("login");
      setError("");
    }
  }

  function submitLogin() {
    setLoading(true); setError("");
    setTimeout(function() {
      var err = onLogin(email.trim(), pwd);
      if (err) { setError(err); setLoading(false); }
    }, 300);
  }

  function submitCreate() {
    if (pwd.length < 6)  { setError("Mot de passe trop court (6 caractères min.)"); return; }
    if (pwd !== pwd2)    { setError("Les mots de passe ne correspondent pas"); return; }
    setLoading(true); setError("");
    var err = ctx.activerCompteEmail(email.trim(), pwd);
    if (err) { setError(err); setLoading(false); return; }
    // Connexion automatique après création
    setTimeout(function() {
      var errLogin = onLogin(email.trim(), pwd);
      if (errLogin) { setError(errLogin); setLoading(false); }
    }, 400);
  }

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(145deg,#1D3557 0%,#2a4a7a 50%,#E63946 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"var(--font)"}}>
      <div style={{background:"#fff",borderRadius:22,padding:"38px 34px",width:"100%",maxWidth:420,boxShadow:"0 40px 100px rgba(0,0,0,0.25)"}}>

        {/* Logo */}
        <div style={{display:"flex",justifyContent:"center",marginBottom:26}}>
          <div style={{background:"#E63946",borderRadius:14,padding:"12px 24px",display:"inline-block"}}>
            <div style={{color:"#fff",fontWeight:900,fontSize:18,letterSpacing:1}}>{"ORPI"}</div>
            <div style={{color:"rgba(255,255,255,0.7)",fontSize:9,letterSpacing:3}}>{"DÉCLIC IMMO"}</div>
          </div>
        </div>
        <h1 style={{textAlign:"center",fontSize:20,fontWeight:800,color:"#1D3557",marginBottom:4}}>{"Pilotage Commercial"}</h1>
        <p style={{textAlign:"center",color:"#94A3B8",fontSize:13,marginBottom:24}}>{"ORPI Pro Amiens"}</p>

        {error && <div className="alert alert-danger" style={{marginBottom:14}}>{"⚠️ "+error}</div>}

        {/* Email (toujours visible) */}
        <div className="form-group" style={{marginBottom:12}}>
          <label className="form-label">{"Adresse email"}</label>
          <div style={{display:"flex",gap:8}}>
            <input type="email" className="form-input" placeholder="votre@email.fr" value={email}
              onChange={function(e){setEmail(e.target.value);setError("");setMode("login");}}
              onKeyDown={function(e){if(e.key==="Enter")checkEmail();}}
              autoComplete="email" style={{flex:1}}/>
            <button className="btn btn-secondary btn-sm" onClick={checkEmail} style={{flexShrink:0}}>{"→"}</button>
          </div>
        </div>

        {/* MODE CONNEXION NORMALE */}
        {mode==="login" && (
          <div>
            <div className="form-group" style={{marginBottom:16}}>
              <label className="form-label">{"Mot de passe"}</label>
              <input type="password" className="form-input" placeholder="••••••••" value={pwd}
                onChange={function(e){setPwd(e.target.value);setError("");}}
                onKeyDown={function(e){if(e.key==="Enter")submitLogin();}}
                autoComplete="current-password"/>
            </div>
            <button className="btn btn-primary" style={{width:"100%",padding:13,fontSize:15,justifyContent:"center"}} onClick={submitLogin} disabled={loading}>
              {loading ? "Connexion…" : "Se connecter →"}
            </button>
            <p style={{textAlign:"center",fontSize:12,color:"#94A3B8",marginTop:12}}>
              {"Première connexion ? Saisissez votre email et cliquez →"}
            </p>
          </div>
        )}

        {/* MODE CRÉATION MOT DE PASSE (nouveau compte) */}
        {mode==="create" && (
          <div>
            <div style={{background:"#F0FDF4",border:"1px solid #A7F3D0",borderRadius:10,padding:"10px 14px",marginBottom:16,fontSize:13,color:"#065F46",fontWeight:600}}>
              {"✅ Compte trouvé ! Choisissez votre mot de passe pour activer votre accès."}
            </div>
            <div className="form-group" style={{marginBottom:12}}>
              <label className="form-label">{"Nouveau mot de passe"}</label>
              <input type="password" className="form-input" placeholder="Minimum 6 caractères" value={pwd}
                onChange={function(e){setPwd(e.target.value);setError("");}}
                autoComplete="new-password"/>
            </div>
            <div className="form-group" style={{marginBottom:16}}>
              <label className="form-label">{"Confirmer le mot de passe"}</label>
              <input type="password" className="form-input" placeholder="Répétez votre mot de passe" value={pwd2}
                onChange={function(e){setPwd2(e.target.value);setError("");}}
                onKeyDown={function(e){if(e.key==="Enter")submitCreate();}}
                autoComplete="new-password"/>
            </div>
            <button className="btn btn-primary" style={{width:"100%",padding:13,fontSize:15,justifyContent:"center",background:"#10B981",boxShadow:"0 4px 16px rgba(16,185,129,0.35)"}} onClick={submitCreate} disabled={loading}>
              {loading ? "Activation…" : "✅ Activer mon compte →"}
            </button>
            <button onClick={function(){setMode("login");setPwd("");setPwd2("");setError("");}} style={{width:"100%",marginTop:8,background:"none",border:"none",color:"#94A3B8",fontSize:12,cursor:"pointer",fontFamily:"var(--font)"}}>
              {"← Retour connexion"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
