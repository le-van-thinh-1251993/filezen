"use client";

import { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProtectPDFPage() {
    const { t } = useLanguage();
    const [processor, setProcessor] = useState<any>(null);
    const [userPassword, setUserPassword] = useState("");
    const [ownerPassword, setOwnerPassword] = useState("");

    useEffect(() => {
        import('@/lib/client-processing/processors/pdf/protect').then(({ ProtectPDFProcessor }) => {
            setProcessor(new ProtectPDFProcessor());
        });
    }, []);

    if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

    const processOptions = {
        userPassword,
        ownerPassword
    };

    return (
        <ClientToolLayout
            title={t['tools.pdf.protect.title'] || 'Protect PDF'}
            description={t['tools.pdf.protect.description'] || 'Add password protection to your PDF files.'}
            processor={processor}
            processOptions={processOptions}
            accept={{
                "application/pdf": [".pdf"]
            }}
            multiple={false}
            submitButtonText={t['tools.pdf.protect.submit'] || 'Protect PDF'}
            submitButtonIcon={Lock}
            downloadFilename="protected-file.pdf"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                    <Label htmlFor="user-password">{t['tools.pdf.protect.userPassword'] || 'User Password (Open)'}</Label>
                    <Input
                        id="user-password"
                        type="password"
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                        placeholder={t['tools.pdf.protect.userPasswordPlaceholder'] || 'Required to open the file'}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="owner-password">{t['tools.pdf.protect.ownerPassword'] || 'Owner Password (Edit)'}</Label>
                    <Input
                        id="owner-password"
                        type="password"
                        value={ownerPassword}
                        onChange={(e) => setOwnerPassword(e.target.value)}
                        placeholder={t['tools.pdf.protect.ownerPasswordPlaceholder'] || 'Required to change permissions'}
                    />
                </div>
            </div>
            <p className="text-sm text-muted-foreground text-center mb-4">
                {t['tools.pdf.protect.localNote'] || 'Note: Passwords are processed locally in your browser.'}
            </p>
        </ClientToolLayout>
    );
}
