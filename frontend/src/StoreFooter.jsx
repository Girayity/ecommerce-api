import { storeInfo } from "./storeInfo.js";

export default function StoreFooter({ brand }) {
  return <footer className="store-footer">
    <div className="shell store-footer-inner">
      <div className="store-footer-brand">{brand}<p>Masaüstü ekipmanlarını keşfet, siparişlerini takip et.</p></div>
      <nav aria-label="Alt bilgi bağlantıları" className="store-footer-links">
        <h2>Bilgi ve destek</h2>
        {Object.entries(storeInfo).map(([slug, page]) => <a key={slug} href={"/bilgi/" + slug}>{page.title}</a>)}
      </nav>
    </div>
    <div className="shell store-footer-bottom">© Mercek Store · Demo mağaza</div>
  </footer>;
}
