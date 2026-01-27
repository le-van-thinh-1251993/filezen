
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";

interface LimitReachedModalProps {
    isOpen: boolean;
    onClose: () => void;
    role: string;
}

export function LimitReachedModal({ isOpen, onClose, role }: LimitReachedModalProps) {
    const isGuest = role === 'guest';
    const { t } = useLanguage();

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-red-600">
                        {t['modal.limitReached.title'] || "Daily Limit Reached"}
                    </DialogTitle>
                    <div className="pt-2 text-base text-muted-foreground">
                        {isGuest ? (
                            <p>
                                {t['usage.guestMode'] || "Guest Mode"}: 3/3. <br /><br />
                                <span dangerouslySetInnerHTML={{ __html: t['modal.limitReached.guest.description'] || "<strong>Sign up for free</strong> to get <strong>10 daily limits</strong> and access more features!" }} />
                            </p>
                        ) : (
                            <p>
                                {t['usage.freeAccount'] || "Free Account"}: 10/10. <br /><br />
                                <span dangerouslySetInnerHTML={{ __html: t['modal.limitReached.user.description'] || "Your limit will reset tomorrow. Upgrade to <strong>Premium</strong> for unlimited access." }} />
                            </p>
                        )}
                    </div>
                </DialogHeader>
                <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
                    <Button variant="outline" onClick={onClose} className="sm:order-1">
                        {t['modal.limitReached.cancel'] || "Close"}
                    </Button>
                    {isGuest ? (
                        <Link href="/register" className="w-full sm:w-auto sm:order-2">
                            <Button className="w-full bg-blue-600 hover:bg-blue-700">
                                {t['modal.limitReached.guest.signupLink'] || "Create Free Account"}
                            </Button>
                        </Link>
                    ) : (
                        <Link href="/pricing" className="w-full sm:w-auto sm:order-2">
                            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                                {t['modal.limitReached.user.upgradeLink'] || "Go Premium"}
                            </Button>
                        </Link>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
