import { AlertCircle, Building2, Users, CreditCard, Settings, Activity, ArrowRight, Calendar, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { RoleManagerWidget, HierarchyLevel } from '@/components/dashboard/role-manager-widget';
import { InviteMemberModal } from '@/components/dashboard/invite-member-modal';

const hierarchyWeight: Record<string, number> = {
  OWNER: 1,
  ADMIN: 2,
  MANAGER: 3,
  DEPARTMENT_LEAD: 4,
  TEAM_LEAD: 5,
  SENIOR: 6,
  MID_LEVEL: 7,
  JUNIOR: 8,
  GUEST: 9,
};

export async function CompanyDashboard({ locale, token, tenantSlug }: { locale: string; token: string; tenantSlug: string }) {
  
  let tenantData: any = null;
  let errorMsg = "";
  
  let currentUserId = ""; 
  // DÜZELTME 1: Enum değişkeni yerine doğrudan string kullanıyoruz
  let currentUserRole = "GUEST"; 
  let members: any[] = [];

  try {
    const meRes = await fetch("http://127.0.0.1:3000/api/v1/auth/me", {
      headers: { "Authorization": `Bearer ${token}` },
      cache: 'no-store'
    });
    
    if (meRes.ok) {
      const meData = await meRes.json();
      currentUserId = meData.id; 
      
      tenantData = meData.tenants?.find((t: any) => t.slug === tenantSlug);
      
      if (!tenantData) {
        throw new Error("Bu çalışma alanına erişim yetkiniz yok veya böyle bir şirket bulunamadı.");
      }

      const membersRes = await fetch(`http://127.0.0.1:3000/api/v1/tenants/${tenantData.id}/members`, {
        headers: { "Authorization": `Bearer ${token}` },
        cache: 'no-store'
      });

      if (membersRes.ok) {
        members = await membersRes.json();
        
        members.sort((a, b) => {
          const weightA = hierarchyWeight[a.hierarchy_level] || 99;
          const weightB = hierarchyWeight[b.hierarchy_level] || 99;
          return weightA - weightB;
        });

        const myMembership = members.find((m: any) => m.user?.id === currentUserId || m.user_id === currentUserId);
        
        if (myMembership) {
          // DÜZELTME 2: Güvence için veritabanından gelen değeri büyük harfli string yapıyoruz
          currentUserRole = myMembership.hierarchy_level?.toUpperCase() || "GUEST";
        } else if (tenantData.owner_id === currentUserId) {
          // DÜZELTME 3: Enum yerine string ataması yapıyoruz
          currentUserRole = "OWNER";
        }
      }
      
    } else {
      throw new Error("Çalışma alanı verileri alınamadı. Oturumunuz süresi dolmuş olabilir.");
    }
  } catch (error: any) {
    errorMsg = error.message || "Bilinmeyen bir bağlantı hatası oluştu.";
  }

  if (errorMsg || !tenantData) {
    return (
      <div className="container mx-auto p-20 max-w-2xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-500 mt-20">
        <div className="p-6 bg-destructive/10 inline-block rounded-full mb-4">
          <AlertCircle className="w-16 h-16 text-destructive" />
        </div>
        <h2 className="text-3xl font-black tracking-tight">Erişim Reddedildi</h2>
        <div className="p-4 bg-muted/50 border rounded-xl text-muted-foreground font-medium">
          {errorMsg}
        </div>
        <Button asChild size="lg" className="mt-4">
          <a href={`http://localhost:3001/${locale}/dashboard`}>Ana Portale Dön</a>
        </Button>
      </div>
    );
  }

  const createdDate = tenantData.created_at 
    ? new Date(tenantData.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Bilinmiyor';

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8 animate-in fade-in duration-700">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-muted/30">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-black text-4xl border-2 border-primary/20 shadow-inner">
            {tenantData.name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tight">
                {tenantData.name}
              </h1>
              <span className="px-3 py-1 bg-green-500/10 text-green-600 text-xs font-bold rounded-full border border-green-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Aktif
              </span>
            </div>
            <p className="text-muted-foreground font-medium flex items-center gap-2 text-sm md:text-base">
              <Activity className="w-4 h-4" />
              Yönetim Paneline Hoş Geldiniz
            </p>
          </div>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <Button variant="outline" className="w-full md:w-auto shadow-sm">
            <Settings className="w-4 h-4 mr-2" />
            Ayarlar
          </Button>
          <Button className="w-full md:w-auto shadow-sm">
            Projeye Git
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-card border border-muted/40 rounded-2xl shadow-sm space-y-4 hover:border-primary/30 transition-colors group">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-500/10 rounded-xl group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black">{members.length > 0 ? members.length : 1}</h3>
            <p className="text-sm font-medium text-muted-foreground mt-1">Aktif Takım Üyesi</p>
          </div>
        </div>

        <div className="p-6 bg-card border border-muted/40 rounded-2xl shadow-sm space-y-4 hover:border-primary/30 transition-colors group">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-purple-500/10 rounded-xl group-hover:scale-110 transition-transform">
              <CreditCard className="w-6 h-6 text-purple-500" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight">Enterprise</h3>
            <p className="text-sm font-medium text-muted-foreground mt-1">Mevcut Lisans Planı</p>
          </div>
        </div>

        <div className="p-6 bg-card border border-muted/40 rounded-2xl shadow-sm space-y-4 hover:border-primary/30 transition-colors group">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-orange-500/10 rounded-xl group-hover:scale-110 transition-transform">
              <Calendar className="w-6 h-6 text-orange-500" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold mt-2">{createdDate}</h3>
            <p className="text-sm font-medium text-muted-foreground mt-1">Kuruluş Tarihi</p>
          </div>
        </div>
      </div>

      <div className="p-8 bg-background border border-muted/40 rounded-3xl shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-bold tracking-tight">Takım Üyeleri ({members.length})</h3>
          </div>
          
          {/* DÜZELTME 4: Next.js Client Boundary tuzağını aşmak için düz string karşılaştırması yapıyoruz */}
          {(currentUserRole === "OWNER" || currentUserRole === "ADMIN") && (
            <InviteMemberModal 
              tenantId={tenantData.id} 
              token={token} 
              requesterRole={currentUserRole as HierarchyLevel} 
            />
          )}
        </div>
        
        <p className="text-sm text-muted-foreground">
          Bu çalışma alanında bulunan üyeler ve yetkileri hiyerarşik sıraya göre listelenmektedir.
        </p>

        <div className="divide-y border border-muted/30 rounded-2xl overflow-hidden bg-card shadow-inner">
          {members.length > 0 ? members.map((member: any) => {
            const isMe = member.user?.id === currentUserId || member.user_id === currentUserId;

            return (
              <div key={member.id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-muted/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold border border-primary/20">
                    {member.user?.email?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div>
                    <div className="font-bold text-base flex items-center gap-2 text-foreground">
                      {member.user?.email || "Bilinmeyen Kullanıcı"}
                      
                      {isMe && (
                        <span className="px-2 py-0.5 bg-secondary text-secondary-foreground text-[10px] rounded-full uppercase font-black tracking-wider">
                          Sen
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      {member.profession?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                
                <RoleManagerWidget 
                  membershipId={member.id} 
                  currentRole={member.hierarchy_level as HierarchyLevel} 
                  targetUserId={member.user?.id || member.user_id} 
                  requesterRole={currentUserRole as HierarchyLevel} 
                  requesterId={currentUserId}
                  token={token}
                />
              </div>
            );
          }) : (
            <div className="p-8 text-center text-muted-foreground font-medium">
              Henüz üye bilgisi çekilemedi.
            </div>
          )}
        </div>
      </div>

      <div className="p-8 bg-muted/20 border border-muted/40 rounded-3xl shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <Building2 className="w-6 h-6 text-primary" />
          <h3 className="text-xl font-bold">Çalışma Alanı Ayarları (JSONB)</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Veritabanındaki <code className="bg-muted px-1.5 py-0.5 rounded text-primary">settings</code> sütunundan gelen esnek yapılandırma verileri:
        </p>
        
        <div className="bg-[#1e1e1e] p-6 rounded-2xl overflow-x-auto shadow-inner border border-primary/10">
          <pre className="text-green-400 font-mono text-sm leading-relaxed">
            {JSON.stringify(tenantData.settings || { mesaj: "Henüz özel bir ayar girilmemiş." }, null, 2)}
          </pre>
        </div>
      </div>

    </div>
  );
}