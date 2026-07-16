import { ExternalLink, X } from "lucide-react";

interface ExternalLinkModalProps {
  url: string;
  platformName: string;
  onClose: () => void;
}

export function ExternalLinkModal({ url, platformName, onClose }: ExternalLinkModalProps) {
  const handleGo = () => {
    window.open(url, "_blank", "noopener,noreferrer");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" dir="rtl">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card rounded-t-3xl p-6 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 left-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-2xl">⚠️</div>
          <div>
            <h3 className="font-bold text-foreground">الانتقال إلى موقع خارجي</h3>
            <p className="text-xs text-muted-foreground">{platformName}</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
          <p className="text-xs text-amber-800 leading-relaxed">
            أفهم أنني سأنتقل إلى موقع أو تطبيق خارجي، وأن <strong>هللة لا ينفذ العملية ولا يضمن أداء المنصة</strong>. هللة لا يستقبل أموالاً ولا يقدم توصية استثمارية.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleGo}
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3.5 rounded-2xl hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="w-4 h-4" />
            فهمت، الانتقال إلى الموقع الرسمي
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl border border-card-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
