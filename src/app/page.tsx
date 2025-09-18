import { AllergyScanner } from '@/components/allergy-scanner';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-8 md:p-12">
      <AllergyScanner />
    </main>
  );
}
