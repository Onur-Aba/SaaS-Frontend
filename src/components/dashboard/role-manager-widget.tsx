"use client";

import { useState } from 'react';
import { Loader2, ShieldAlert, Check } from 'lucide-react';

export enum HierarchyLevel {
  OWNER = 'OWNER',                   
  ADMIN = 'ADMIN',                   
  MANAGER = 'MANAGER',               
  DEPARTMENT_LEAD = 'DEPARTMENT_LEAD', 
  TEAM_LEAD = 'TEAM_LEAD',           
  SENIOR = 'SENIOR',                 
  MID_LEVEL = 'MID_LEVEL',           
  JUNIOR = 'JUNIOR',                 
  GUEST = 'GUEST',                   
}

const hierarchyWeight: Record<string, number> = {
  OWNER: 1, ADMIN: 2, MANAGER: 3, DEPARTMENT_LEAD: 4, TEAM_LEAD: 5,
  SENIOR: 6, MID_LEVEL: 7, JUNIOR: 8, GUEST: 9,
};

interface RoleManagerProps {
  membershipId: string;
  currentRole: HierarchyLevel;
  requesterRole: string; 
  requesterId: string; // İsteği atan kişinin ID'si
  targetUserId: string; // Satırdaki kişinin ID'si
  token: string;
}

export function RoleManagerWidget({ 
  membershipId, currentRole, requesterRole, requesterId, targetUserId, token 
}: RoleManagerProps) {
  const [role, setRole] = useState<HierarchyLevel>(currentRole);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. AŞILMAZ KİMLİK KONTROLÜ (Bütün boşlukları ve harf farklarını yok ediyoruz)
  const safeReqId = String(requesterId || "REQ_BOS").toLowerCase().trim();
  const safeTargetId = String(targetUserId || "TARGET_BOS").toLowerCase().trim();
  const isSelf = safeReqId === safeTargetId;

  // 2. MATEMATİKSEL AĞIRLIK KONTROLÜ
  const reqWeight = hierarchyWeight[String(requesterRole).toUpperCase()] || 99;
  const targetWeight = hierarchyWeight[String(currentRole).toUpperCase()] || 99;
  
  // EĞER KENDİSİYSE VEYA KARŞIDAKİ KİŞİ ÜST/EŞİT RÜTBEDEYSE KUTU FİZİKSEL OLARAK KİLİTLENİR
  const isDisabled = isSelf || (reqWeight >= targetWeight);

  const handleRoleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as HierarchyLevel;
    const newRoleWeight = hierarchyWeight[String(newRole).toUpperCase()] || 99;
    
    if (reqWeight >= newRoleWeight) {
      setErrorMsg("Kendinizden daha üst veya eşit bir yetki veremezsiniz.");
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
      return;
    }

    setIsLoading(true);
    setStatus('idle');
    setErrorMsg('');

    try {
      const response = await fetch(`http://127.0.0.1:3000/api/v1/memberships/${membershipId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ hierarchyLevel: newRole })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Yetki güncellenemedi.");
      }

      setRole(newRole); 
      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000); 
      
    } catch (err: any) {
      setRole(currentRole); 
      setErrorMsg(err.message);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1 w-full max-w-[200px]">
      <div className="relative flex items-center">
        <select
          value={role}
          onChange={handleRoleChange}
          disabled={isDisabled || isLoading}
          className={`w-full appearance-none px-3 py-2 text-sm font-semibold rounded-lg border transition-colors outline-none focus:ring-2 focus:ring-primary/50
            ${isDisabled 
              ? 'bg-muted/50 text-muted-foreground border-transparent cursor-not-allowed opacity-60' 
              : 'bg-background text-foreground border-border hover:border-primary/50 cursor-pointer'}
          `}
        >
          {Object.values(HierarchyLevel).map((lvl) => {
            const optionWeight = hierarchyWeight[lvl];
            const isOptionDisabled = reqWeight >= optionWeight;

            return (
              <option key={lvl} value={lvl} disabled={isOptionDisabled}>
                {lvl.replace('_', ' ')}
                {/* GÖRSEL HATA AYIKLAMA: Kendi kutusunda kilitli olduğunu kullanıcıya gösteriyoruz */}
                {isSelf && role === lvl ? " (Sizin Rolünüz)" : isOptionDisabled ? " (Yetkiniz Yok)" : ""}
              </option>
            );
          })}
        </select>
        
        {/* İKONLAR */}
        <div className="absolute right-3 pointer-events-none">
          {isLoading && <Loader2 className="w-4 h-4 text-primary animate-spin" />}
          {status === 'success' && <Check className="w-4 h-4 text-green-600 animate-in zoom-in" />}
          {status === 'error' && <ShieldAlert className="w-4 h-4 text-destructive animate-in zoom-in" />}
          {!isLoading && status === 'idle' && !isDisabled && (
            <svg className="w-4 h-4 text-muted-foreground opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          )}
        </div>
      </div>
      {status === 'error' && (
        <span className="text-[10px] font-medium text-destructive animate-in fade-in slide-in-from-top-1">
          {errorMsg}
        </span>
      )}
    </div>
  );
}