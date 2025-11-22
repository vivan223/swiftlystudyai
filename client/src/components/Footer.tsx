import { Link } from "wouter";
import logoIcon from "@assets/generated_images/swiftlystudy_logo_icon_purple.png";

export function Footer() {
  return (
    <footer className="border-t py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src={logoIcon} alt="SwiftlyStudy AI" className="h-6 w-6" />
              <span className="text-xl font-bold">SwiftlyStudy AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              AI-powered study tools to help you learn smarter and achieve your goals.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/dashboard"><span className="hover:text-foreground cursor-pointer">Dashboard</span></Link></li>
              <li><Link href="/chat"><span className="hover:text-foreground cursor-pointer">AI Chat</span></Link></li>
              <li><Link href="/quiz"><span className="hover:text-foreground cursor-pointer">Quiz Generator</span></Link></li>
              <li><Link href="/flashcards"><span className="hover:text-foreground cursor-pointer">Flashcards</span></Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span className="hover:text-foreground cursor-pointer">Documentation</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Study Guide</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Blog</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Support</span></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span className="hover:text-foreground cursor-pointer">About</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Privacy</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Terms</span></li>
              <li><span className="hover:text-foreground cursor-pointer">Contact</span></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© 2025 SwiftlyStudy AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
