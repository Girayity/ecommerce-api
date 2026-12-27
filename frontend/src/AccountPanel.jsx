import { useState } from "react";
import StoreIcon from "./StoreIcon.jsx";
import { normalizeName } from "./demoProfile.js";
import { readOrderHistory } from "./orderHistory.js";

export default function AccountPanel({ profileName, onEnter, onLeave, onOrders, onCatalog }) {
  const [name, setName] = useState("");
  const [hasGuestOrders] = useState(() => readOrderHistory().length > 0);
  const [copyOrders, setCopyOrders] = useState(true);

  function submit(event) {
    event.preventDefault();
    const normalized = normalizeName(name);
    if (normalized) onEnter(normalized, hasGuestOrders && copyOrders);
  }

  return <section className="account-page" aria-labelledby="account-title">
    <div className="account-intro">
      <div className="section-kicker">DEMO PROFİL</div>
      <h1 id="account-title">Hesabım</h1>
      <p>Profilini ve siparişlerini tek yerden takip et.</p>
    </div>
    {!profileName ? <div className="account-layout">
      <div className="account-card">
        <div className="account-avatar"><StoreIcon name="user" size={26}/></div>
        <h2>Demo profiline gir</h2>
        <p className="muted">Devam etmek için bir isim yaz.</p>
        <form className="account-fields" onSubmit={submit}>
          <label>İsim<input value={name} onChange={(event) => setName(event.target.value)}
            placeholder="Örn. Giray" maxLength={60} required autoComplete="off"/></label>
          {hasGuestOrders && <label className="account-checkbox"><input type="checkbox" checked={copyOrders}
            onChange={(event) => setCopyOrders(event.target.checked)}/> Önceki tarayıcı siparişlerimi bu profile kopyala</label>}
          <button className="primary-button" disabled={!normalizeName(name)}>Devam et <StoreIcon name="arrow" size={17}/></button>
        </form>
        <p className="account-note">Bu demo isimle çalışır. İsim doğrulanmaz ve bilgiler bu tarayıcıda tutulur.</p>
      </div>
      <aside className="account-benefits"><div className="section-kicker">MERCEK STORE</div>
        <h2>Alışverişin hep yanında</h2>
        <ul><li>Sipariş durumlarını takip et</li><li>Geçmiş alışverişlerini görüntüle</li><li>Demo profilini görüntüle</li></ul>
        <button onClick={onCatalog}>Mağazaya dön <StoreIcon name="arrow" size={16}/></button>
      </aside>
    </div> : <div className="account-layout">
      <div className="account-card">
        <div className="account-avatar">{Array.from(profileName)[0].toLocaleUpperCase("tr-TR")}</div>
        <div className="section-kicker">DEMO PROFİLİN</div>
        <h2>Merhaba, {profileName}</h2>
        <p className="muted">Profilin bu tarayıcıda açık.</p>
        <div className="account-profile-row"><span>İsim</span><strong>{profileName}</strong></div>
        <button className="primary-button" onClick={onOrders}>Siparişlerimi görüntüle <StoreIcon name="arrow" size={17}/></button>
      </div>
      <aside className="account-benefits"><div className="section-kicker">HESAP MENÜSÜ</div>
        <h2>Hesabın</h2>
        <button onClick={onOrders}>Siparişlerim <StoreIcon name="arrow" size={16}/></button>
        <button onClick={onLeave}>Profilden çık</button>
        <button onClick={onCatalog}>Mağazaya dön <StoreIcon name="arrow" size={16}/></button>
        <p className="account-note">Aynı ismi tekrar yazarak bu tarayıcıdaki demo geçmişine dönebilirsin.</p>
      </aside>
    </div>}
  </section>;
}
