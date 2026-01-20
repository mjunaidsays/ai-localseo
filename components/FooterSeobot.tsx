import Link from 'next/link'

export default function FooterSeobot() {
  return (
    <footer className="bg-black/90 backdrop-blur-md border-t border-gray-900/50 py-12 md:py-16 relative">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Logo */}
        <div className="mb-8">
          <span className="text-2xl font-bold text-primary-green">LocalSEO</span>
        </div>

        {/* Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Contact Founders */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact founders</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="mailto:contact@nuclieos.com"
                  className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline"
                >
                  contact@nuclieos.com
                </Link>
              </li>
              <li>
                <Link
                  href="https://www.linkedin.com/company/nuclieos/posts/?feedView=all"
                  target="_blank"
                  className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline"
                >
                  linkedin
                </Link>
              </li>
              <li>
                <Link
                  href="https://www.instagram.com/nuclieos/"
                  target="_blank"
                  className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline"
                >
                  Instagram
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Affiliate Program
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Knowledge Base
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  News
                </Link>
              </li>
            </ul>
          </div>

          {/* API & Integrations */}
          <div>
            <h3 className="text-white font-semibold mb-4">API & Integrations</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  REST API
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  NextJs integration
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Webhooks
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  WordPress
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Webflow
                </Link>
              </li>
            </ul>
          </div>

          {/* Mars Verse */}
          <div>
            <h3 className="text-white font-semibold mb-4">Mars Verse</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  John Rush
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  MarsX
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  Unicorn Platform
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-400 hover:text-primary-green transition-colors text-sm hover:underline">
                  DevHunt
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-900 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm mb-4 md:mb-0">
            Copyright © 2025 LocalSEO AI
          </p>
          {/* <div className="flex items-center text-gray-500 text-sm">
            <span>Built on </span>
            <Link
              href="https://unicornplatform.com"
              target="_blank"
              className="ml-1 text-primary-green hover:underline"
            >
              Unicorn Platform
            </Link>
          </div> */}
        </div>
      </div>
    </footer>
  )
}
