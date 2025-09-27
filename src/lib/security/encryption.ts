/**
 * PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
 * 
 * Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
 * 
 * This software is proprietary and confidential. It is provided solely for 
 * evaluation purposes in connection with a coding challenge/technical assessment.
 * 
 * RESTRICTIONS:
 * - NO COMMERCIAL USE
 * - NO COPYING, MODIFICATION, OR DISTRIBUTION
 * - NO DERIVATIVE WORKS
 * - NO REVERSE ENGINEERING
 * 
 * By accessing this file, you agree to be bound by the terms of the LICENSE file.
 * Any unauthorized use is strictly prohibited and may result in legal action.
 */


import CryptoJS from "crypto-js";
import {
  randomBytes,
  createCipher,
  createDecipher,
  scrypt,
  randomUUID,
} from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

// Encryption configuration
export interface EncryptionConfig {
  algorithm: string;
  keyLength: number;
  ivLength: number;
  saltLength: number;
  iterations: number;
}

// Default encryption configuration
export const defaultEncryptionConfig: EncryptionConfig = {
  algorithm: "aes-256-gcm",
  keyLength: 32, // 256 bits
  ivLength: 16, // 128 bits
  saltLength: 32, // 256 bits
  iterations: 100000, // PBKDF2 iterations
};

// Encryption key management
class EncryptionKeyManager {
  private masterKey: string;

  constructor() {
    this.masterKey =
      process.env.ENCRYPTION_MASTER_KEY || this.generateMasterKey();
  }

  private generateMasterKey(): string {
    return randomBytes(32).toString("hex");
  }

  async deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    return scryptAsync(password, salt, 32) as Promise<Buffer>;
  }

  getMasterKey(): string {
    return this.masterKey;
  }

  // Generate a new encryption key
  generateKey(): string {
    return randomBytes(32).toString("hex");
  }

  // Generate a random salt
  generateSalt(): Buffer {
    return randomBytes(32);
  }

  // Generate a random IV
  generateIV(): Buffer {
    return randomBytes(16);
  }
}

const keyManager = new EncryptionKeyManager();

// AES encryption/decryption
export class AESEncryption {
  private config: EncryptionConfig;

  constructor(config: EncryptionConfig = defaultEncryptionConfig) {
    this.config = config;
  }

  // Encrypt data using AES-256-GCM
  async encrypt(
    plaintext: string,
    key?: string
  ): Promise<{
    encrypted: string;
    iv: string;
    salt: string;
    tag: string;
  }> {
    const encryptionKey = key || keyManager.getMasterKey();
    const salt = keyManager.generateSalt();
    const iv = keyManager.generateIV();

    // Derive key from password and salt
    const derivedKey = await keyManager.deriveKey(encryptionKey, salt);

    // Encrypt the data
    const cipher = createCipher("aes-256-gcm", derivedKey);
    cipher.setAAD(Buffer.from("marcopolo-challenge", "utf8"));

    let encrypted = cipher.update(plaintext, "utf8", "hex");
    encrypted += cipher.final("hex");

    const tag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString("hex"),
      salt: salt.toString("hex"),
      tag: tag.toString("hex"),
    };
  }

  // Decrypt data using AES-256-GCM
  async decrypt(
    encryptedData: {
      encrypted: string;
      iv: string;
      salt: string;
      tag: string;
    },
    key?: string
  ): Promise<string> {
    const encryptionKey = key || keyManager.getMasterKey();
    const salt = Buffer.from(encryptedData.salt, "hex");
    const iv = Buffer.from(encryptedData.iv, "hex");
    const tag = Buffer.from(encryptedData.tag, "hex");

    // Derive key from password and salt
    const derivedKey = await keyManager.deriveKey(encryptionKey, salt);

    // Decrypt the data
    const decipher = createDecipher("aes-256-gcm", derivedKey);
    decipher.setAAD(Buffer.from("marcopolo-challenge", "utf8"));
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encryptedData.encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  }
}

// Simple encryption using CryptoJS (for non-sensitive data)
export class SimpleEncryption {
  private secretKey: string;

  constructor() {
    this.secretKey =
      process.env.SIMPLE_ENCRYPTION_KEY ||
      "default-secret-key-change-in-production";
  }

  // Encrypt data
  encrypt(data: string): string {
    return CryptoJS.AES.encrypt(data, this.secretKey).toString();
  }

  // Decrypt data
  decrypt(encryptedData: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.secretKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  // Encrypt object
  encryptObject(obj: any): string {
    return this.encrypt(JSON.stringify(obj));
  }

  // Decrypt object
  decryptObject<T>(encryptedData: string): T {
    const decrypted = this.decrypt(encryptedData);
    return JSON.parse(decrypted);
  }
}

// Password hashing
export class PasswordHasher {
  private saltRounds: number;

  constructor(saltRounds: number = 12) {
    this.saltRounds = saltRounds;
  }

  // Hash password
  async hashPassword(password: string): Promise<string> {
    const salt = CryptoJS.lib.WordArray.random(128 / 8);
    const hash = CryptoJS.PBKDF2(password, salt, {
      keySize: 256 / 32,
      iterations: this.saltRounds * 1000,
    });

    return salt.toString() + hash.toString();
  }

  // Verify password
  async verifyPassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    const salt = CryptoJS.enc.Hex.parse(hashedPassword.substr(0, 32));
    const hash = hashedPassword.substr(32);

    const testHash = CryptoJS.PBKDF2(password, salt, {
      keySize: 256 / 32,
      iterations: this.saltRounds * 1000,
    });

    return hash === testHash.toString();
  }
}

// Data masking utilities
export class DataMasker {
  // Mask email address
  static maskEmail(email: string): string {
    const [localPart, domain] = email.split("@");
    if (localPart.length <= 2) {
      return `${localPart[0]}*@${domain}`;
    }
    return `${localPart[0]}${"*".repeat(localPart.length - 2)}${
      localPart[localPart.length - 1]
    }@${domain}`;
  }

  // Mask phone number
  static maskPhone(phone: string): string {
    if (phone.length <= 4) {
      return "*".repeat(phone.length);
    }
    return phone.slice(0, -4) + "****";
  }

  // Mask credit card number
  static maskCreditCard(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\D/g, "");
    if (cleaned.length < 8) {
      return "*".repeat(cleaned.length);
    }
    return (
      cleaned.slice(0, 4) + "*".repeat(cleaned.length - 8) + cleaned.slice(-4)
    );
  }

  // Mask SSN
  static maskSSN(ssn: string): string {
    const cleaned = ssn.replace(/\D/g, "");
    if (cleaned.length !== 9) {
      return "*".repeat(cleaned.length);
    }
    return "***-**-" + cleaned.slice(-4);
  }

  // Mask IP address
  static maskIP(ip: string): string {
    const parts = ip.split(".");
    if (parts.length !== 4) {
      return "*".repeat(ip.length);
    }
    return `${parts[0]}.${parts[1]}.***.***`;
  }
}

// Token generation
export class TokenGenerator {
  // Generate secure random token
  static generateToken(length: number = 32): string {
    return randomBytes(length).toString("hex");
  }

  // Generate UUID
  static generateUUID(): string {
    return randomUUID();
  }

  // Generate API key
  static generateAPIKey(): string {
    return `mp_${randomBytes(24).toString("hex")}`;
  }

  // Generate session token
  static generateSessionToken(): string {
    return `sess_${randomBytes(32).toString("hex")}`;
  }

  // Generate password reset token
  static generatePasswordResetToken(): string {
    return `reset_${randomBytes(32).toString("hex")}`;
  }
}

// Encryption service
export class EncryptionService {
  private aesEncryption: AESEncryption;
  private simpleEncryption: SimpleEncryption;
  private passwordHasher: PasswordHasher;

  constructor() {
    this.aesEncryption = new AESEncryption();
    this.simpleEncryption = new SimpleEncryption();
    this.passwordHasher = new PasswordHasher();
  }

  // Encrypt sensitive data
  async encryptSensitive(data: string): Promise<string> {
    const encrypted = await this.aesEncryption.encrypt(data);
    return JSON.stringify(encrypted);
  }

  // Decrypt sensitive data
  async decryptSensitive(encryptedData: string): Promise<string> {
    const parsed = JSON.parse(encryptedData);
    return await this.aesEncryption.decrypt(parsed);
  }

  // Encrypt non-sensitive data
  encryptSimple(data: string): string {
    return this.simpleEncryption.encrypt(data);
  }

  // Decrypt non-sensitive data
  decryptSimple(encryptedData: string): string {
    return this.simpleEncryption.decrypt(encryptedData);
  }

  // Hash password
  async hashPassword(password: string): Promise<string> {
    return await this.passwordHasher.hashPassword(password);
  }

  // Verify password
  async verifyPassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    return await this.passwordHasher.verifyPassword(password, hashedPassword);
  }

  // Mask sensitive data
  maskData(
    type: "email" | "phone" | "creditcard" | "ssn" | "ip",
    data: string
  ): string {
    switch (type) {
      case "email":
        return DataMasker.maskEmail(data);
      case "phone":
        return DataMasker.maskPhone(data);
      case "creditcard":
        return DataMasker.maskCreditCard(data);
      case "ssn":
        return DataMasker.maskSSN(data);
      case "ip":
        return DataMasker.maskIP(data);
      default:
        return "*".repeat(data.length);
    }
  }
}

// Export encryption utilities
export const encryptionUtils = {
  AESEncryption,
  SimpleEncryption,
  PasswordHasher,
  DataMasker,
  TokenGenerator,
  EncryptionService,
  keyManager,
  configs: {
    default: defaultEncryptionConfig,
  },
};
