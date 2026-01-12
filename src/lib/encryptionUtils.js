import CryptoJS from 'crypto-js';

const SECRET_KEY = process.env.NEXT_PUBLIC_REDUX_SECRET_KEY || ''; 

export const encryptData = (data) => {
  if (!SECRET_KEY) return data; 

  try {
    const stringified = JSON.stringify(data);
    return CryptoJS.AES.encrypt(stringified, SECRET_KEY).toString();
  } catch (err) {
    console.error('Encryption failed:', err);
    return data;
  }
};

export const decryptData = (cipherText) => {
  if (!SECRET_KEY) return cipherText; 

  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decrypted);
  } catch (err) {
    console.error('Decryption failed:', err);
    return cipherText;
  }
};
