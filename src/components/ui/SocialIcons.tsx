import {
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Link as LinkIcon,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import type { SocialIconKey } from "@/types/database";

export const SOCIAL_ICON_MAP: Record<SocialIconKey, LucideIcon> = {
  instagram: Instagram,
  linkedin: Linkedin,
  facebook: Facebook,
  x: Globe,
  youtube: Youtube,
  website: Globe,
  link: LinkIcon,
};

export function SocialIcon({
  name,
  className,
}: {
  name: SocialIconKey;
  className?: string;
}) {
  const Icon = SOCIAL_ICON_MAP[name] ?? LinkIcon;
  return <Icon className={className} aria-hidden />;
}
