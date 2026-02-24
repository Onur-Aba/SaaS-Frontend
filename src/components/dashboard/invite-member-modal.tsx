"use client";

import { useState } from 'react';
import { Loader2, Plus, Mail, X, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HierarchyLevel } from './role-manager-widget';

// Backend'deki Enum'un aynısı (Formda seçtirebilmek için)
export enum Profession {
  FRONTEND_DEV = 'FRONTEND_DEV',
  BACKEND_DEV = 'BACKEND_DEV',
  FULLSTACK_DEV = 'FULLSTACK_DEV',
  MOBILE_DEV = 'MOBILE_DEV',
  DEVOPS_ENGINEER = 'DEVOPS_ENGINEER',
  UI_UX_DESIGNER = 'UI_UX_DESIGNER',
  GRAPHIC_DESIGNER = 'GRAPHIC_DESIGNER',
  QA_AUTOMATION = 'QA_AUTOMATION',
  PRODUCT_OWNER = 'PRODUCT_OWNER',
  MARKETING_SPECIALIST = 'MARKETING_SPECIALIST',
  GENERAL_MANAGER = 'GENERAL_MANAGER',
  CLIENT = 'CLIENT', 
}

interface InviteModalProps {
  tenantId: string;
  token: string;
  requesterRole: HierarchyLevel;
}

export function InviteMemberModal({ tenantId, token, requesterRole }: InviteModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form stateleri
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<HierarchyLevel>(HierarchyLevel.JUNIOR);
  const [profession, setProfession] = useState<Profession>(Profession.FULLSTACK_DEV);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const response = await fetch(`http://127.0.0.1:3000/api/v1/memberships/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          tenantId: tenantId,
          email: email,
          hierarchyLevel: role,
          profession: profession
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Davet gönderilirken bir hata oluştu.");
      }

      setSuccessMsg(data.message || "Davet başarıyla gönderildi!");
      setEmail(''); // Formu temizle
      
      // 2 saniye sonra pencereyi kapat
      setTimeout(() => {
        setIsOpen(false);
        setSuccessMsg('');
      }, 2000);

    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} size="sm" className="shadow-md">
        <Plus className="w-4 h-4 mr-2" />
        Yeni Üye Davet Et
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border shadow-2xl rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            
            <div className="flex items-center justify-between p-6 border-b bg-muted/20">
              <h3 className="font-bold text-lg">Takım Arkadaşı Davet Et</h3>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-muted rounded-full transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {errorMsg && (
                <div className="p-3 bg-destructive/10 text-destructive text-sm font-medium rounded-lg flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-green-500/10 text-green-600 text-sm font-medium rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {successMsg}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" /> E-posta Adresi
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="isim@sirket.com"
                  className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Yetki Seviyesi</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as HierarchyLevel)}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    {Object.values(HierarchyLevel).map((lvl) => {
                      // Admin başkasına Owner veya Admin veremez (UI Koruması)
                      if (requesterRole === HierarchyLevel.ADMIN && (lvl === HierarchyLevel.OWNER || lvl === HierarchyLevel.ADMIN)) {
                        return null;
                      }
                      return (
                        <option key={lvl} value={lvl}>{lvl.replace('_', ' ')}</option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Departman/Meslek</label>
                  <select
                    value={profession}
                    onChange={(e) => setProfession(e.target.value as Profession)}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    {Object.values(Profession).map((prof) => (
                      <option key={prof} value={prof}>{prof.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  İptal
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Davet Gönder
                </Button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}