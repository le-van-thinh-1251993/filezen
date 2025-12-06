import Link from "next/link";
import { Facebook, Twitter, Instagram, Youtube, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-200 mt-20">
      <div className="container mx-auto px-4 py-12">
        {/* Top section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-10 border-b border-slate-700">
          
          {/* Product */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">PRODUCT</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/features" className="hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/tools" className="hover:text-white transition-colors">Tools</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">RESOURCES</h3>
            <ul className="space-y-3">
              <li><Link href="/desktop" className="hover:text-white transition-colors">MultiTool Desktop</Link></li>
              <li><Link href="/mobile" className="hover:text-white transition-colors">MultiTool Mobile</Link></li>
              <li><Link href="/api" className="hover:text-white transition-colors">MultiTool API</Link></li>
              <li><Link href="/extensions" className="hover:text-white transition-colors">Browser Extensions</Link></li>
              <li><Link href="/tutorials" className="hover:text-white transition-colors">Video Tutorials</Link></li>
            </ul>
          </div>

          {/* Solutions */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">SOLUTIONS</h3>
            <ul className="space-y-3">
              <li><Link href="/business" className="hover:text-white transition-colors">Business</Link></li>
              <li><Link href="/education" className="hover:text-white transition-colors">Education</Link></li>
              <li><Link href="/developers" className="hover:text-white transition-colors">Developers</Link></li>
              <li><Link href="/nonprofit" className="hover:text-white transition-colors">Non-Profit</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">LEGAL</h3>
            <ul className="space-y-3">
              <li><Link href="/security" className="hover:text-white transition-colors">Security</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/cookies" className="hover:text-white transition-colors">Cookies</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">COMPANY</h3>
            <ul className="space-y-3">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/press" className="hover:text-white transition-colors">Press</Link></li>
              <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
            </ul>
          </div>
        </div>

        {/* Middle section - App Downloads */}
        <div className="py-10 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-6">GET IT ON</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl">
            {/* Google Play */}
            <Button variant="outline" className="bg-slate-800 border-slate-700 hover:bg-slate-700 h-14">
              <div className="flex items-center">
                <div className="text-2xl mr-2">📱</div>
                <div className="text-left">
                  <div className="text-xs text-slate-400">GET IT ON</div>
                  <div className="text-sm font-semibold">Google Play</div>
                </div>
              </div>
            </Button>

            {/* App Store */}
            <Button variant="outline" className="bg-slate-800 border-slate-700 hover:bg-slate-700 h-14">
              <div className="flex items-center">
                <div className="text-2xl mr-2">📱</div>
                <div className="text-left">
                  <div className="text-xs text-slate-400">Download on the</div>
                  <div className="text-sm font-semibold">App Store</div>
                </div>
              </div>
            </Button>

            {/* Mac App Store */}
            <Button variant="outline" className="bg-slate-800 border-slate-700 hover:bg-slate-700 h-14">
              <div className="flex items-center">
                <div className="text-2xl mr-2">💻</div>
                <div className="text-left">
                  <div className="text-xs text-slate-400">Download on the</div>
                  <div className="text-sm font-semibold">Mac App Store</div>
                </div>
              </div>
            </Button>

            {/* Microsoft Store */}
            <Button variant="outline" className="bg-slate-800 border-slate-700 hover:bg-slate-700 h-14">
              <div className="flex items-center">
                <div className="text-2xl mr-2">🪟</div>
                <div className="text-left">
                  <div className="text-xs text-slate-400">Available in</div>
                  <div className="text-sm font-semibold">Microsoft Store</div>
                </div>
              </div>
            </Button>
          </div>
        </div>

        {/* Bottom section */}
        <div className="pt-10 flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0">
            <div className="flex items-center space-x-4 mb-4">
              {/* Social Icons */}
              <Link href="https://facebook.com" className="text-slate-400 hover:text-white">
                <Facebook className="w-5 h-5" />
              </Link>
              <Link href="https://twitter.com" className="text-slate-400 hover:text-white">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="https://instagram.com" className="text-slate-400 hover:text-white">
                <Instagram className="w-5 h-5" />
              </Link>
              <Link href="https://youtube.com" className="text-slate-400 hover:text-white">
                <Youtube className="w-5 h-5" />
              </Link>
              <Link href="https://github.com" className="text-slate-400 hover:text-white">
                <Github className="w-5 h-5" />
              </Link>
            </div>
            
            {/* Language Selector */}
            <div className="relative inline-block">
              <select className="bg-slate-800 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg appearance-none">
                <option>English</option>
                <option>Vietnamese (Tiếng Việt)</option>
                <option>Español</option>
                <option>Français</option>
                <option>Deutsch</option>
                <option>日本語</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                ▼
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center md:text-right">
            <p className="text-slate-400">
              © Multi-Tool Online {currentYear} • Your All-in-One File Toolkit
            </p>
            <p className="text-slate-500 text-sm mt-2">
              Made with ❤️ for developers and creatives worldwide
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}