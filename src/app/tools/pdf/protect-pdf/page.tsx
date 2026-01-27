"use client";

import { useState, useEffect } from "react";
import { Lock, Unlock } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Mode = 'lock' | 'unlock';

export default function ProtectPDFPage() {
    const { t } = useLanguage();
    const [mode, setMode] = useState<Mode>('lock');
    const [processor, setProcessor] = useState<any>(null);

    // Lock mode states
    const [userPassword, setUserPassword] = useState("");
    const [ownerPassword, setOwnerPassword] = useState("");

    // Unlock mode - no password needed for restrictions removal

    useEffect(() => {
        if (mode === 'lock') {
            import('@/lib/client-processing/processors/pdf/protect').then(({ ProtectPDFProcessor }) => {
                setProcessor(new ProtectPDFProcessor());
            });
        } else {
            import('@/lib/client-processing/processors/pdf/unlock').then(({ UnlockPDFProcessor }) => {
                setProcessor(new UnlockPDFProcessor());
            });
        }
    }, [mode]);

    if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

    const processOptions = mode === 'lock'
        ? { userPassword, ownerPassword }
        : {}; // No password needed for restrictions removal

    const title = mode === 'lock'
        ? (t['tools.pdf.protect.title'] || 'Protect PDF')
        : (t['tools.pdf.unlock.title'] || 'Unlock PDF');

    const description = mode === 'lock'
        ? (t['tools.pdf.protect.description'] || 'Add password protection to your PDF files.')
        : (t['tools.pdf.unlock.description'] || 'Remove password protection from your PDF files.');

    return (
        <div className="container mx-auto py-8 px-4">
            <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="w-full">
                <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
                    <TabsTrigger value="lock" className="flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        {t['tools.pdf.protect.lockTab'] || 'Lock PDF'}
                    </TabsTrigger>
                    <TabsTrigger value="unlock" className="flex items-center gap-2">
                        <Unlock className="w-4 h-4" />
                        {t['tools.pdf.unlock.unlockTab'] || 'Unlock PDF'}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="lock">
                    <ClientToolLayout
                        title={title}
                        description={description}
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
                </TabsContent>

                <TabsContent value="unlock">
                    <ClientToolLayout
                        title={title}
                        description={description}
                        processor={processor}
                        processOptions={processOptions}
                        accept={{
                            "application/pdf": [".pdf"]
                        }}
                        multiple={false}
                        submitButtonText={t['tools.pdf.unlock.submit'] || 'Remove Restrictions'}
                        submitButtonIcon={Unlock}
                        downloadFilename="unlocked-file.pdf"
                    >
                        <div className="max-w-2xl mx-auto mb-6 space-y-4">
                            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                                    {t['tools.pdf.unlock.howItWorks'] || 'How it works'}
                                </h3>
                                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                                    <li>{t['tools.pdf.unlock.feature1'] || 'Removes copy/edit/print restrictions'}</li>
                                    <li>{t['tools.pdf.unlock.feature2'] || 'No password required'}</li>
                                    <li>{t['tools.pdf.unlock.feature3'] || 'Works on PDFs that can be opened without password'}</li>
                                </ul>
                            </div>
                            <p className="text-sm text-muted-foreground text-center">
                                {t['tools.pdf.unlock.localNote'] || 'Note: Processing is done locally in your browser. This only works for PDFs with restrictions (owner password), not user password protection.'}
                            </p>
                        </div>
                    </ClientToolLayout>
                </TabsContent>
            </Tabs>
        </div>
    );
}
