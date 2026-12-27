"""Add example catalog records without changing existing products."""
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Category, Product

DEMO_CATALOG = {
    "Klavye ve Fare": [
        ("Mekanik Klavye", "Türkçe Q dizilimli mekanik klavye.", "2499.00", 12),
        ("Kablosuz Mouse", "USB alıcılı, ergonomik kablosuz fare.", "899.90", 4),
        ("Kompakt Klavye", "Masaüstü için kompakt klavye.", "1599.00", 3),
        ("Sessiz Kablosuz Klavye", "Düşük profilli tuşlarıyla sessiz yazım sağlar.", "1899.00", 10),
        ("Sayısal Tuş Takımı", "USB bağlantılı bağımsız sayısal klavye.", "649.90", 18),
        ("Ergonomik Mouse", "Dikey tutuş tasarımına sahip kablosuz fare.", "1249.00", 6),
        ("Trackball Fare", "Başparmakla kontrol edilen hareketli topa sahip fare.", "1799.00", 4),
        ("Oyuncu Mouse", "Ayarlanabilir hassasiyetli kablolu fare.", "999.90", 11),
    ],
    "Görüntü": [
        ("27 İnç Monitör", "QHD çözünürlüklü masaüstü monitörü.", "8499.00", 7),
        ("USB-C Görüntü Kablosu", "İki metre USB-C görüntü kablosu.", "349.90", 15),
        ("24 İnç Monitör", "Full HD çözünürlüklü ince çerçeveli ekran.", "5299.00", 8),
        ("32 İnç Geniş Monitör", "Geniş çalışma alanı sunan QHD ekran.", "12499.00", 3),
        ("Full HD Webcam", "Görüntülü görüşmeler için USB kamera.", "1499.00", 12),
    ],
    "Ses": [
        ("Kablosuz Kulaklık", "Bluetooth bağlantılı kulak üstü kulaklık.", "2199.00", 5),
        ("Masaüstü Mikrofon", "USB bağlantılı masaüstü mikrofonu.", "1299.00", 2),
        ("Masaüstü Hoparlör", "İkili stereo masaüstü hoparlör seti.", "1899.00", 8),
        ("Bluetooth Kulak İçi Kulaklık", "Şarj kutulu kablosuz kulak içi kulaklık.", "1199.00", 14),
        ("Ses Barı", "Monitör altına yerleşen kompakt stereo ses barı.", "1599.90", 5),
        ("USB Ses Mikseri", "Masaüstü ses seviyelerini ayarlayan USB mikser.", "2899.00", 3),
    ],
    "Aksesuar": [
        ("Laptop Standı", "Ayarlanabilir alüminyum dizüstü standı.", "749.00", 9),
        ("Geniş Mousepad", "Klavye ve fare için kaymaz tabanlı geniş masa matı.", "449.90", 20),
        ("Laptop Çantası", "15.6 inç dizüstü bilgisayar için dolgulu çanta.", "899.00", 7),
        ("Tablet Standı", "Açısı ayarlanabilir katlanır tablet tutucu.", "599.00", 13),
        ("Klavye Bilek Desteği", "Uzun yazım seansları için yumuşak bilek desteği.", "399.00", 16),
    ],
    "Bağlantı": [
        ("USB-C Hub", "HDMI, USB ve kart okuyucu bağlantıları sunar.", "1799.90", 7),
        ("Gigabit Ağ Switch", "Beş portlu masaüstü ağ anahtarı.", "1149.00", 9),
        ("HDMI Kablosu", "İki metre HDMI görüntü kablosu.", "299.90", 25),
        ("Ethernet Kablosu", "Üç metre Cat 6 ağ bağlantı kablosu.", "199.90", 30),
    ],
    "Aydınlatma": [
        ("Ayarlanabilir Masa Lambası", "Üç ışık seviyesi sunan LED masa lambası.", "999.00", 8),
        ("Monitör Işık Barı", "Ekran üzerine takılan ayarlanabilir masa ışığı.", "1499.00", 6),
        ("LED Şerit", "İki metrelik masa arkası aydınlatma şeridi.", "549.90", 12),
    ],
    "Depolama": [
        ("500 GB Taşınabilir SSD", "USB-C bağlantılı kompakt taşınabilir sürücü.", "2199.00", 7),
        ("1 TB Taşınabilir SSD", "Dosya taşımak için USB-C bağlantılı sürücü.", "3499.00", 4),
        ("USB Bellek 128 GB", "Günlük dosya aktarımı için USB bellek.", "449.90", 22),
    ],
}


def seed_demo(db: Session) -> tuple[int, int]:
    categories_added = 0
    products_added = 0
    for name, products in DEMO_CATALOG.items():
        category = db.scalar(select(Category).where(Category.name == name).order_by(Category.id).limit(1))
        if category is None:
            category = Category(name=name)
            db.add(category)
            db.flush()
            categories_added += 1
        for title, description, price, stock in products:
            existing = db.scalar(select(Product.id).where(
                Product.name == title, Product.category_id == category.id,
            ).limit(1))
            if existing is None:
                db.add(Product(
                    name=title, description=description, price=Decimal(price),
                    stock=stock, category_id=category.id,
                ))
                products_added += 1
    db.commit()
    return categories_added, products_added


if __name__ == "__main__":
    from app.database import SessionLocal

    with SessionLocal() as session:
        categories, products = seed_demo(session)
    print(f"Eklenen kategori: {categories}, ürün: {products}")
