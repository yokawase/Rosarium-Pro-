import React, { useState } from 'react';
import { signInWithGoogle } from '../lib/supabase';
import { Flower, Loader2 } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      await signInWithGoogle();
      // Redirect happens automatically
    } catch (error) {
      console.error(error);
      setErrorMsg('ログインに失敗しました。もう一度お試しください。');
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#FDFBF7] p-6 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-green-50 rounded-full blur-3xl opacity-60 z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-rose-50 rounded-full blur-3xl opacity-60 z-0"></div>

      <div className="relative z-10 max-w-md w-full bg-white/80 backdrop-blur-md border border-white shadow-xl rounded-2xl p-8 md:p-12 text-center">
        
        {/* Logo Area */}
        <div className="flex flex-col items-center mb-10">
          <div className="bg-green-100 p-4 rounded-full text-green-800 mb-6 shadow-sm">
            <Flower size={48} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-serif font-bold text-gray-900 tracking-tight mb-3">Rosarium</h1>
          <p className="text-gray-500 font-serif italic text-lg">
            Infinite Garden Log
          </p>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <p className="text-gray-600 leading-relaxed mb-8">
            日々の薔薇のお世話を、<br/>美しく、静かに記録しましょう。
          </p>

          {errorMsg && (
             <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4">
               {errorMsg}
             </div>
          )}

          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full py-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 relative overflow-hidden group"
          >
            {isLoading ? (
              <Loader2 className="animate-spin text-gray-400" size={24} />
            ) : (
              <>
                 {/* Google Icon SVG */}
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                <span>Googleで続ける</span>
              </>
            )}
          </button>
          
          <p className="text-xs text-gray-400 mt-6">
             ログインすることで、利用規約とプライバシーポリシーに同意したものとみなされます。
          </p>
        </div>
      </div>
      
      {/* Footer / Copyright */}
      <div className="absolute bottom-6 text-gray-400 text-xs font-serif">
        &copy; {new Date().getFullYear()} Rosarium
      </div>
    </div>
  );
};
