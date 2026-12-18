// Web Crypto: as chaves privadas não são exportadas nem persistidas.
const hex = (b: ArrayBuffer) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
const bytes = (s: string) => new TextEncoder().encode(s);
export function distance(a: string, b: string) {
  return Array.from(
    a,
    (c, i) =>
      (parseInt(c, 16) ^ parseInt(b[i], 16)).toString(2).split("1").length - 1,
  ).reduce((a, b) => a + b, 0);
}
export async function experiment(i: number, t: number, v: number[], s: string) {
  const c = globalThis.crypto?.subtle;
  if (!c) throw Error("Use localhost ou HTTPS para executar a operação.");
  const hash = async (data: BufferSource) =>
    hex(await c.digest("SHA-256", data));
  if (i === 12) {
    const name = v[0] ? "AES-GCM" : "AES-CTR",
      data = bytes(s.repeat(t)),
      nonce = crypto.getRandomValues(new Uint8Array(v[0] ? 12 : 16));
    const params = v[0]
      ? { name, iv: nonce, tagLength: 128 }
      : { name, counter: nonce, length: 64 };
    const gen = () =>
      c.generateKey({ name, length: 256 }, false, ["encrypt", "decrypt"]);
    const key = await gen(),
      encrypted = await c.encrypt(params, key, data);
    let plain = "Autenticação recusada";
    try {
      const clear = await c.decrypt(
        params,
        v[1] ? await gen() : key,
        encrypted,
      );
      plain = v[1]
        ? "Sem autenticação · bytes " + hex(clear)
        : new TextDecoder().decode(clear);
    } catch (e) {
      if (!v[1]) throw e;
    }
    return [hex(nonce.buffer), hex(encrypted), plain];
  }
  if (i === 13) {
    const gen = () =>
      c.generateKey(
        {
          name: "RSA-OAEP",
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: "SHA-256",
        },
        false,
        ["encrypt", "decrypt"],
      );
    const pair = await gen(),
      data = bytes(s + t),
      encrypted = await c.encrypt("RSA-OAEP", pair.publicKey, data);
    let plain = "Chave incompatível";
    try {
      plain = new TextDecoder().decode(
        await c.decrypt(
          "RSA-OAEP",
          v[0] ? pair.privateKey : (await gen()).privateKey,
          encrypted,
        ),
      );
    } catch (e) {
      if (v[0]) throw e;
    }
    return [
      await hash(await c.exportKey("spki", pair.publicKey)),
      hex(encrypted),
      plain,
    ];
  }
  if (i === 14)
    return [
      await hash(bytes(s + t)),
      await hash(bytes(s + t + (v[0] ? "." : ""))),
    ];
  if (i === 15) {
    const pair = await c.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign", "verify"],
    );
    const alg = { name: "ECDSA", hash: "SHA-256" },
      msg = bytes(s + t),
      sig = await c.sign(alg, pair.privateKey, msg);
    const verify = async (b: Uint8Array<ArrayBuffer>) =>
      (await c.verify(alg, pair.publicKey, sig, b)) ? "Válida" : "Inválida";
    return [
      hex(await c.exportKey("spki", pair.publicKey)),
      hex(sig),
      await verify(msg),
      await verify(bytes(s + t + (v[0] ? "." : ""))),
    ];
  }
  const gen = () =>
    c.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
  const derive = async (priv: CryptoKey, pub: CryptoKey) =>
    hash(await c.deriveBits({ name: "ECDH", public: pub }, priv, 256));
  const out: string[] = [];
  for (let k = 0; k < t; k++) {
    const a = await gen(),
      b = await gen();
    out.push(
      await derive(a.privateKey, b.publicKey),
      await derive(b.privateKey, v[0] ? a.publicKey : (await gen()).publicKey),
    );
  }
  return out;
}
