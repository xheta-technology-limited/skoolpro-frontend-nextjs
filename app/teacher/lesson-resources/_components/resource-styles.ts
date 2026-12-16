import {
  AudioSquare,
  Document,
  DocumentText,
  Gallery,
  Link1,
  PresentionChart,
  PlayCircle,
  type Icon,
} from "iconsax-reactjs";

import { IconBrandYoutube, IconMusic, IconWaveform } from "@tabler/icons-react";
import {
  FilePdfIcon,
  MicrosoftPowerpointLogoIcon,
} from "@phosphor-icons/react";

export type KindStyle = {
  icon: Icon;
  tile: string;
  accent: string;
  badge: string;
  label: string;
};

export const KIND_STYLES: Record<string, KindStyle> = {
  pdf: {
    icon: FilePdfIcon,
    tile: "bg-[#FDECEC]",
    accent: "text-error-200",
    badge: "bg-[#FDECEC] text-error-200",
    label: "PDF",
  },
  document: {
    icon: DocumentText,
    tile: "bg-[#FDECEC]",
    accent: "text-error-200",
    badge: "bg-[#FDECEC] text-error-200",
    label: "DOC",
  },
  video: {
    icon: PlayCircle,
    tile: "bg-primary-bg",
    accent: "text-primary-400",
    badge: "bg-primary-bg text-primary-500",
    label: "VID",
  },
  link: {
    icon: Link1,
    tile: "bg-[#EDFDFA]",
    accent: "text-success-200",
    badge: "bg-[#EDFDFA] text-success-200",
    label: "URL",
  },
  slides: {
    icon: PresentionChart,
    tile: "bg-secondary-100",
    accent: "text-warning-200",
    badge: "bg-secondary-100 text-warning-200",
    label: "PPT",
  },
  presentation: {
    icon: PresentionChart,
    tile: "bg-secondary-100",
    accent: "text-warning-200",
    badge: "bg-secondary-100 text-warning-200",
    label: "PPT",
  },
  ppt: {
    icon: MicrosoftPowerpointLogoIcon,
    tile: "bg-secondary-100",
    accent: "text-warning-200",
    badge: "bg-secondary-100 text-warning-200",
    label: "PPT",
  },
  audio: {
    icon: IconWaveform,
    tile: "bg-primary-bg",
    accent: "text-primary-300",
    badge: "bg-primary-bg text-primary-400",
    label: "MP3",
  },
  mp3: {
    icon: IconMusic,
    tile: "bg-primary-bg",
    accent: "text-primary-300",
    badge: "bg-primary-bg text-primary-400",
    label: "MP3",
  },
  image: {
    icon: Gallery,
    tile: "bg-[#EDFDFA]",
    accent: "text-success-200",
    badge: "bg-[#EDFDFA] text-success-200",
    label: "IMG",
  },
  img: {
    icon: Gallery,
    tile: "bg-[#EDFDFA]",
    accent: "text-success-200",
    badge: "bg-[#EDFDFA] text-success-200",
    label: "IMG",
  },
};

export const DEFAULT_KIND_STYLE: KindStyle = {
  icon: Document,
  tile: "bg-base-white",
  accent: "text-neutrals-600",
  badge: "bg-base-white text-neutrals-600",
  label: "",
};

export type StatusStyle = {
  pill: string;
  dot: string;
  text: string;
};

export const STATUS_STYLES: Record<string, StatusStyle> = {
  published: {
    pill: "bg-[#EDFDFA]",
    dot: "bg-success-200",
    text: "text-success-200",
  },
  draft: {
    pill: "bg-[#FDF6EC]",
    dot: "bg-warning-200",
    text: "text-warning-200",
  },
  archived: {
    pill: "bg-primary-bg",
    dot: "bg-neutrals-400",
    text: "text-neutrals-600",
  },
};

export const DEFAULT_STATUS_STYLE: StatusStyle = {
  pill: "bg-base-white",
  dot: "bg-neutrals-300",
  text: "text-neutrals-600",
};

export const getKindStyle = (kind?: string): KindStyle =>
  (kind && KIND_STYLES[kind.toLowerCase()]) || DEFAULT_KIND_STYLE;

export const getStatusStyle = (status?: string): StatusStyle =>
  (status && STATUS_STYLES[status.toLowerCase()]) || DEFAULT_STATUS_STYLE;

export const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
