using System;
using System.Security.Cryptography;
using System.Text;

namespace ProjectK.Services
{
    public static class EncryptionService
    {
        private static readonly string PrivateKey = Environment.GetEnvironmentVariable("PRIVATE_KEY") ?? throw new InvalidOperationException("PRIVATE_KEY environment variable is not set.");

        public static string HashData(string data)
        {
            using var hmac = new HMACSHA512(Encoding.UTF8.GetBytes(PrivateKey));
            var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
            return Convert.ToBase64String(hash);
        }

        public static bool VerifyHash(string data, string storedHash)
        {
            var computedHash = HashData(data);
            return storedHash == computedHash;
        }

        public static string EncryptData(string data)
        {
            using var aes = Aes.Create();
            aes.Key = Encoding.UTF8.GetBytes(PrivateKey.PadRight(32, '0').Substring(0, 32)); // Ensure key is 32 bytes
            aes.GenerateIV();

            using var encryptor = aes.CreateEncryptor(aes.Key, aes.IV);
            var dataBytes = Encoding.UTF8.GetBytes(data);

            var encryptedData = encryptor.TransformFinalBlock(dataBytes, 0, dataBytes.Length);

            var result = new byte[aes.IV.Length + encryptedData.Length];
            Array.Copy(aes.IV, 0, result, 0, aes.IV.Length);
            Array.Copy(encryptedData, 0, result, aes.IV.Length, encryptedData.Length);

            return Convert.ToBase64String(result);
        }

        public static string DecryptData(string encryptedData)
        {
            var fullCipher = Convert.FromBase64String(encryptedData);

            using var aes = Aes.Create();
            aes.Key = Encoding.UTF8.GetBytes(PrivateKey.PadRight(32, '0').Substring(0, 32)); // Ensure key is 32 bytes

            var iv = new byte[aes.BlockSize / 8];
            var cipher = new byte[fullCipher.Length - iv.Length];

            Array.Copy(fullCipher, 0, iv, 0, iv.Length);
            Array.Copy(fullCipher, iv.Length, cipher, 0, cipher.Length);

            aes.IV = iv;

            using var decryptor = aes.CreateDecryptor(aes.Key, aes.IV);
            var decryptedData = decryptor.TransformFinalBlock(cipher, 0, cipher.Length);

            return Encoding.UTF8.GetString(decryptedData);
        }
    }
}
