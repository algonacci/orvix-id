import { useMatch } from "react-router-dom";
import { whatsappUrl } from "@/data/siteContent";
import { MessageCircle } from "lucide-react";

const WhatsAppButton = () => {
  const onBlogIndex = useMatch("/blog");
  const placement = onBlogIndex
    ? "absolute right-5 top-20 z-10 size-10 sm:right-6 sm:top-24 lg:right-10 min-[1360px]:fixed min-[1360px]:bottom-6 min-[1360px]:right-6 min-[1360px]:top-auto min-[1360px]:size-14"
    : "fixed bottom-6 right-6 z-50 size-14";

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${placement} hidden items-center justify-center rounded-full bg-[#25D366] shadow-lg hover:scale-110 transition-transform sm:flex`}
      aria-label="Chat WhatsApp"
    >
      <MessageCircle size={28} className="max-w-[60%] text-foreground" />
    </a>
  );
};

export default WhatsAppButton;
