import React from "react";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  MessageCircle,
} from "lucide-react";

function TikTokIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <h2>mkatoliki</h2>
          <p>
            Your trusted Catholic shop for prayer books, rosaries,
            sacramentals, gifts and church supplies.
          </p>
        </div>

        <div>
          <h3>Shop</h3>
          <ul>
            <li>Books</li>
            <li>Rosaries</li>
            <li>Crosses</li>
            <li>Prayer Items</li>
            <li>Candles</li>
          </ul>
        </div>

        <div>
          <h3>Contact</h3>

          <p>
            <Phone size={16} /> +254 105 380 740
          </p>

          <p>
            <Mail size={16} /> mkatoliki01@gmail.com
          </p>

          <p>
            <MapPin size={16} /> Nairobi, Kenya
          </p>
        </div>

        <div>
          <h3>Follow Us</h3>

          <div className="footer-socials">
            <a
              href="https://wa.me/254105380740"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              <MessageCircle size={20} />
            </a>

            <a
              href="https://www.facebook.com/profile.php?id=61575071607472"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <Facebook size={20} />
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={20} />
            </a>

            <a
              href="https://www.tiktok.com/@mkatoliki4reel"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
            >
              <TikTokIcon size={20} />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} mkatoliki. All rights reserved.
      </div>
    </footer>
  );
}