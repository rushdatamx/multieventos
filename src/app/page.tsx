"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setIsLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* RushData icon - top left */}
      <div className="absolute top-4 left-4">
        <Image
          src="/rushdata-icono.png"
          alt="RushData"
          width={40}
          height={40}
          priority
        />
      </div>

      {/* Main content - centered */}
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        {/* Multieventos logo */}
        <div className="mb-8">
          <Image
            src="/logo-multieventos.jpg"
            alt="Multieventos"
            width={180}
            height={60}
            priority
            className="object-contain"
          />
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Gestiona tu Mobiliario.
        </h1>

        {/* Subtitle */}
        <p className="text-gray-500 text-center mb-8 max-w-sm">
          Visualiza. Analiza. Decide. Con inteligencia de{" "}
          <span className="font-semibold text-gray-700">RushData</span>.
        </p>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-gray-700">
              Correo electronico
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm text-gray-700">
              Contrasena
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-blue-500 hover:bg-blue-600 text-white font-medium"
            disabled={isLoading}
          >
            {isLoading ? "Cargando..." : "Continuar"}
          </Button>
        </form>

        {/* Footer text */}
        <p className="mt-8 text-sm text-gray-400">
          Panel exclusivo para clientes autorizados de RushData.
        </p>
      </div>
    </div>
  );
}
