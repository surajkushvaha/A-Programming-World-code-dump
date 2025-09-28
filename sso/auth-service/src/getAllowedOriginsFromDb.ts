export async function getAllowedOriginsFromDb(): Promise<string[]> {
  // Simulate DB call
  return [
    'http://localhost:3000',
    'https://client1.example.com',
    'https://client2.example.com',
  ];
}
