import {
  LayoutDashboard,
  UserMinus,
  Users,
  UserCheck,
  Heart,
  Star,
  MessageSquare,
  Clock,
  ShieldCheck,
  Search,
  Upload,
  ListChecks,
  BarChart3,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Download,
  Copy,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Scale,
  VolumeX,
  Info,
  Trash2,
  TrendingUp,
  TrendingDown,
  Camera,
  Play,
  Pause,
  Music,
  Video,
  Image as LucideImage,
  Filter,
  Sun,
  Moon,
  Calendar,
  Menu,
  ArrowLeft,
  Eye,
  Award,
  HelpCircle,
  Smile,
  FileText,
  FileCode,
  FileJson,
  Film,
  Mic,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  AtSign,
  Globe
} from 'lucide-react';

const DEFAULT_STROKE = 1.85;

export function IconDashboard({ size = 18, className = '' }) {
  return <LayoutDashboard size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconUserMinus({ size = 18, className = '' }) {
  return <UserMinus size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconUsers({ size = 18, className = '' }) {
  return <Users size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconUserCheck({ size = 18, className = '' }) {
  return <UserCheck size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconHeart({ size = 18, className = '', filled = false }) {
  return (
    <Heart
      size={size}
      strokeWidth={DEFAULT_STROKE}
      fill={filled ? 'currentColor' : 'none'}
      className={className}
      aria-hidden="true"
    />
  );
}

export function IconStar({ size = 16, className = '', filled = false }) {
  return (
    <Star
      size={size}
      strokeWidth={DEFAULT_STROKE}
      fill={filled ? '#F59E0B' : 'none'}
      color={filled ? '#F59E0B' : 'currentColor'}
      className={className}
      aria-hidden="true"
    />
  );
}

export function IconMessage({ size = 18, className = '' }) {
  return <MessageSquare size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconClock({ size = 18, className = '' }) {
  return <Clock size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconShield({ size = 18, className = '' }) {
  return <ShieldCheck size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconSearch({ size = 16, className = '' }) {
  return <Search size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconUpload({ size = 18, className = '' }) {
  return <Upload size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconListChecks({ size = 18, className = '' }) {
  return <ListChecks size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconBarChart({ size = 18, className = '' }) {
  return <BarChart3 size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconArrowUpRight({ size = 14, className = '' }) {
  return <ArrowUpRight size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconBell({ size = 17, className = '' }) {
  return <Bell size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconCheckCircle({ size = 16, className = '' }) {
  return <CheckCircle2 size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconAlertTriangle({ size = 16, className = '' }) {
  return <AlertTriangle size={size} strokeWidth={DEFAULT_STROKE} color="#B45309" className={className} aria-hidden="true" />;
}

export function IconDownload({ size = 15, className = '' }) {
  return <Download size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconCopy({ size = 15, className = '' }) {
  return <Copy size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconRefreshCw({ size = 15, className = '' }) {
  return <RefreshCw size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconClose({ size = 16, className = '' }) {
  return <X size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconChevronLeft({ size = 16, className = '' }) {
  return <ChevronLeft size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconChevronRight({ size = 16, className = '' }) {
  return <ChevronRight size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconScale({ size = 16, className = '' }) {
  return <Scale size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconVolumeX({ size = 16, className = '' }) {
  return <VolumeX size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconInfo({ size = 16, className = '' }) {
  return <Info size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconTrash({ size = 15, className = '' }) {
  return <Trash2 size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconTrendingUp({ size = 15, className = '' }) {
  return <TrendingUp size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconTrendingDown({ size = 15, className = '' }) {
  return <TrendingDown size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconCamera({ size = 16, className = '' }) {
  return <Camera size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconPlay({ size = 16, className = '' }) {
  return <Play size={size} strokeWidth={DEFAULT_STROKE} fill="currentColor" className={className} aria-hidden="true" />;
}

export function IconPause({ size = 16, className = '' }) {
  return <Pause size={size} strokeWidth={DEFAULT_STROKE} fill="currentColor" className={className} aria-hidden="true" />;
}

export function IconMusic({ size = 16, className = '' }) {
  return <Music size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconVideo({ size = 16, className = '' }) {
  return <Video size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconImage({ size = 16, className = '' }) {
  return <LucideImage size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconFilter({ size = 16, className = '' }) {
  return <Filter size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconSun({ size = 16, className = '' }) {
  return <Sun size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconMoon({ size = 16, className = '' }) {
  return <Moon size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconCalendar({ size = 16, className = '' }) {
  return <Calendar size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconMenu({ size = 18, className = '' }) {
  return <Menu size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconArrowLeft({ size = 16, className = '' }) {
  return <ArrowLeft size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconEye({ size = 16, className = '' }) {
  return <Eye size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconAward({ size = 16, className = '' }) {
  return <Award size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconHelpCircle({ size = 16, className = '' }) {
  return <HelpCircle size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconSmile({ size = 16, className = '' }) {
  return <Smile size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconFileText({ size = 16, className = '' }) {
  return <FileText size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconFileCode({ size = 16, className = '' }) {
  return <FileCode size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconFileJson({ size = 16, className = '' }) {
  return <FileJson size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconFilm({ size = 16, className = '' }) {
  return <Film size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconMic({ size = 16, className = '' }) {
  return <Mic size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconBookOpen({ size = 16, className = '' }) {
  return <BookOpen size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconPanelLeftClose({ size = 16, className = '' }) {
  return <PanelLeftClose size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconPanelLeftOpen({ size = 16, className = '' }) {
  return <PanelLeftOpen size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconAtSign({ size = 14, className = '' }) {
  return <AtSign size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}

export function IconGlobe({ size = 15, className = '' }) {
  return <Globe size={size} strokeWidth={DEFAULT_STROKE} className={className} aria-hidden="true" />;
}
