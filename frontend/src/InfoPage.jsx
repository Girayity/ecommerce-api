import { storeInfo } from "./storeInfo.js";
import StoreFooter from "./StoreFooter.jsx";

export default function InfoPage({ slug, brand }) {
  const page = Object.hasOwn(storeInfo, slug) ? storeInfo[slug] : null;
  return <>
    <header className="topbar"><div className="shell header-inner">
      <a className="brand-button" href="/" aria-label="Mercek Store ana sayfa">{brand}</a>
      <a className="info-back" href="/">Mağazaya dön</a>
    </div></header>
    <main className="shell info-page">
      <div className="section-kicker">BİLGİ VE DESTEK</div>
      <h1>{page?.title || "Sayfa bulunamadı"}</h1>
      {page && <p className="muted">{page.description}</p>}
      <div className="info-layout">
        <div className="info-content">
          {page ? page.sections.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)
            : <p>Bu bilgi sayfası mevcut değil. Aşağıdaki bağlantılardan devam edebilirsin.</p>}
        </div>
        <nav className="info-nav" aria-label="Bilgi sayfaları">
          {Object.entries(storeInfo).map(([key, item]) => <a key={key} href={"/bilgi/" + key}
            aria-current={key === slug ? "page" : undefined}>{item.title}</a>)}
        </nav>
      </div>
    </main>
    <StoreFooter brand={brand}/>
  </>;
}
