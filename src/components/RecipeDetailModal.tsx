import { useState } from 'react';
import { X, Star, ShoppingCart, Check, MessageSquare, User, Heart, Share2, Shield, Clock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import CropMark from '@/components/CropMark';

interface Recipe {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  crop: string;
  isPopular?: boolean;
  discount?: number;
  seller?: string;
  location?: string;
  sold?: number;
}

interface RecipeDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe: Recipe;
}

const mockReviews = [
  { id: '1', user: 'คุณสมชาย', rating: 5, comment: 'ผลลัพธ์ดีมาก! เมลอนหวานขึ้นเยอะเลย', date: '2 วันที่แล้ว' },
  { id: '2', user: 'คุณสมหญิง', rating: 4, comment: 'สูตรดี ทำตามง่าย แนะนำเลยครับ', date: '1 สัปดาห์ที่แล้ว' },
  { id: '3', user: 'คุณประยุทธ์', rating: 5, comment: 'เหมาะสำหรับมือใหม่ ทำตามง่ายมาก!', date: '2 สัปดาห์ที่แล้ว' },
];

const RecipeDetailModal = ({ isOpen, onClose, recipe }: RecipeDetailModalProps) => {
  const [autoApply, setAutoApply] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'user' | 'seller', message: string}[]>([]);

  if (!isOpen) return null;

  const handlePurchase = () => {
    toast.success(`ซื้อสูตรสำเร็จ!`, {
      description: `"${recipe.name}" ถูกเพิ่มในคลังสูตรของคุณแล้ว`,
    });
    onClose();
  };

  const handleAddToCart = () => {
    toast.success(`เพิ่มลงตะกร้าแล้ว`, {
      description: `${recipe.name} x ${quantity}`,
    });
  };

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    toast.success(isFollowing ? 'ยกเลิกติดตามแล้ว' : 'ติดตามร้านค้าแล้ว');
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;

    setChatHistory(prev => [...prev, { sender: 'user', message: chatMessage }]);
    setChatMessage('');

    // Mock seller response
    setTimeout(() => {
      setChatHistory(prev => [...prev, {
        sender: 'seller',
        message: 'สวัสดีครับ! มีอะไรให้ช่วยเหลือไหมครับ?'
      }]);
    }, 1000);
  };

  const displayedReviews = showAllReviews ? mockReviews : mockReviews.slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
        {/* Handle */}
        <div className="sticky top-0 bg-card pt-3 pb-2 z-10">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto" />
        </div>

        {/* Hero Image */}
        <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
          <CropMark crop={recipe.crop} size="lg" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {recipe.discount && (
              <span className="px-2 py-1 bg-alert text-white text-sm font-bold rounded-lg">
                ลด {recipe.discount}%
              </span>
            )}
            {recipe.isPopular && (
              <span className="px-2 py-1 bg-accent text-white text-sm font-bold rounded-lg">
               ขายดี
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="absolute bottom-3 right-3 flex gap-2">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className="p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-alert text-alert' : 'text-muted-foreground'}`} />
            </button>
            <button className="p-2 rounded-full bg-white/80 hover:bg-white transition-colors">
              <Share2 className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Title & Price */}
          <div>
            <h2 className="text-xl font-bold text-foreground leading-tight">{recipe.name}</h2>
            <div className="flex items-center gap-2 mt-2">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-medium text-foreground">{recipe.rating}</span>
              <span className="text-sm text-muted-foreground">({recipe.reviews} รีวิว)</span>
              {recipe.sold && (
                <span className="text-sm text-muted-foreground">• ขายแล้ว {recipe.sold}</span>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-3xl font-bold text-alert">฿{recipe.price}</span>
              {recipe.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">฿{recipe.originalPrice}</span>
              )}
            </div>
          </div>

          {/* Seller Info */}
          {recipe.seller && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{recipe.seller}</p>
                <p className="text-xs text-muted-foreground">{recipe.location}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowChat(true)}
                  className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                 แชท
                </button>
                <button
                  onClick={handleFollow}
                  className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${
                    isFollowing
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-primary text-primary hover:bg-primary/5'
                  }`}
                >
                  {isFollowing ? 'ติดตามแล้ว' : 'ติดตาม'}
                </button>
              </div>
            </div>
          )}

          {/* Benefits */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-primary/5">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-xs text-muted-foreground text-center">รับประกัน 7 วัน</span>
            </div>
            <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-harvest/5">
              <Clock className="w-5 h-5 text-harvest" />
              <span className="text-xs text-muted-foreground text-center">อัปเดตตลอด</span>
            </div>
          </div>

          {/* Description */}
          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-2">รายละเอียดสูตร</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {recipe.description}
            </p>
          </div>

          {/* Features */}
          <div className="premium-card p-4">
            <h3 className="font-semibold text-foreground mb-3">สิ่งที่คุณจะได้รับ</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                ตารางรอบรดน้ำที่ปรับแต่งมาแล้ว
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                ค่าตั้งเวลาพ่นหมอกและพัดลม
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                คู่มือการเลี้ยงตามระยะเวลา
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                อัปเดตฟรีตลอดชีพ
              </li>
            </ul>
          </div>

          {/* Reviews Section */}
          <div className="premium-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                รีวิวจากผู้ใช้
              </h3>
              <span className="text-xs text-muted-foreground">{recipe.reviews} รีวิว</span>
            </div>

            <div className="space-y-3">
              {displayedReviews.map((review) => (
                <div key={review.id} className="p-3 rounded-xl bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium text-foreground text-sm">{review.user}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                  <p className="text-xs text-muted-foreground mt-1">{review.date}</p>
                </div>
              ))}
            </div>

            {mockReviews.length > 2 && (
              <button
                onClick={() => setShowAllReviews(!showAllReviews)}
                className="w-full mt-3 text-sm text-primary font-medium hover:underline"
              >
                {showAllReviews ? 'แสดงน้อยลง' : `ดูทั้งหมด ${recipe.reviews} รีวิว`}
              </button>
            )}
          </div>

          {/* Auto-Apply Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-accent/5 border border-accent/20">
            <div>
              <span className="font-medium text-foreground">ใช้สูตรนี้อัตโนมัติ</span>
              <p className="text-xs text-muted-foreground">เปิดใช้กับกระถางใหม่โดยอัตโนมัติ</p>
            </div>
            <Switch
              checked={autoApply}
              onCheckedChange={setAutoApply}
            />
          </div>

          {/* Quantity & Buttons */}
          <div className="sticky bottom-0 bg-card pt-3 pb-2 border-t border-border -mx-5 px-5">
            <div className="flex gap-2">
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3 rounded-xl border-2 border-primary text-primary font-medium flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                เพิ่มลงตะกร้า
              </button>
              <button
                onClick={handlePurchase}
                className="flex-1 btn-gradient flex items-center justify-center gap-2"
              >
                ซื้อเลย ฿{recipe.price}
              </button>
            </div>
          </div>
        </div>

        {/* Chat Modal */}
        {showChat && (
          <div className="fixed inset-0 z-60 flex items-end justify-center">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowChat(false)}
            />
            <div className="relative w-full max-w-lg bg-card rounded-t-3xl shadow-2xl animate-slide-up h-[60vh] flex flex-col">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{recipe.seller}</p>
                    <p className="text-xs text-primary">ออนไลน์</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowChat(false)}
                  className="p-2 rounded-xl bg-muted hover:bg-muted/80"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatHistory.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-8">
                    เริ่มสนทนากับร้านค้า...
                  </p>
                )}
                {chatHistory.map((chat, idx) => (
                  <div
                    key={idx}
                    className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] p-3 rounded-2xl ${
                      chat.sender === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'bg-muted text-foreground rounded-bl-md'
                    }`}>
                      <p className="text-sm">{chat.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-border flex gap-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="พิมพ์ข้อความ..."
                  className="flex-1 px-4 py-2 rounded-xl bg-muted border-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  onClick={handleSendMessage}
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-medium"
                >
                  ส่ง
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeDetailModal;