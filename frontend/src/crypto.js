

export function loadOrCreateKeys(userId) {
  return {
    publicKey: "dummy-public-key",
    secretKey: "dummy-secret-key",
  };
}

export function encryptFor(text, publicKey, secretKey) {
  return {
    ciphertext: text,
    nonce: "",
  };
}

export function decryptFrom(ciphertext, nonce, senderPublicKey, secretKey) {
  return ciphertext;
}

export function safetyNumber(publicKey1, publicKey2) {
  return "0000-0000-0000-0000";
}


