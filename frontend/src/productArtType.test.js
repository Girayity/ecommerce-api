import test from "node:test";
import assert from "node:assert/strict";
import { productArtType } from "./productArtType.js";

test("selects an illustration by product name", () => {
  assert.equal(productArtType("Mekanik Klavye"), "keyboard");
  assert.equal(productArtType("Kablosuz Mouse"), "mouse");
  assert.equal(productArtType("27 İnç Monitör"), "monitor");
  assert.equal(productArtType("Kablosuz Kulaklık"), "headphones");
  assert.equal(productArtType("Masaüstü Mikrofon"), "microphone");
  assert.equal(productArtType("Laptop Standı"), "stand");
  assert.equal(productArtType("USB-C Görüntü Kablosu"), "cable");
  assert.equal(productArtType("Geniş Mousepad"), "mat");
  assert.equal(productArtType("Monitör Işık Barı"), "lamp");
  assert.equal(productArtType("Full HD Webcam"), "webcam");
  assert.equal(productArtType("Masaüstü Hoparlör"), "speaker");
  assert.equal(productArtType("USB-C Hub"), "hub");
  assert.equal(productArtType("500 GB Taşınabilir SSD"), "storage");
  assert.equal(productArtType("Laptop Çantası"), "bag");
  assert.equal(productArtType("Klavye Bilek Desteği"), "wrist");
  assert.equal(productArtType("Diğer ürün"), "box");
});
