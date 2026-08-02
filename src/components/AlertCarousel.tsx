import { useRef, useState, useEffect } from 'react';
import { AlertTriangle, Droplets, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'success';
  title: string;
  potName: string;
  potId: string;
  icon: 'water' | 'nutrient' | 'harvest';
}

interface AlertCarouselProps {
  alerts: Alert[];
  onAlertClick: (potId: string) => void;
  onViewAll: () => void;
}

const AlertCarousel = ({ alerts, onAlertClick, onViewAll }: AlertCarouselProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const ref = scrollRef.current;
    if (ref) {
      ref.addEventListener('scroll', checkScroll);
      return () => ref.removeEventListener('scroll', checkScroll);
    }
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 220;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const getIcon = (icon: string) => {
    switch (icon) {
      case 'water':
        return <Droplets className="w-5 h-5" />;
      case 'nutrient':
        return <AlertTriangle className="w-5 h-5" />;
      case 'harvest':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getCardClass = (type: string) => {
    switch (type) {
      case 'critical':
        return 'alert-card';
      case 'warning':
        return 'alert-card warning';
      case 'success':
        return 'alert-card success';
      default:
        return 'alert-card';
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'text-destructive';
      case 'warning':
        return 'text-alert';
      case 'success':
        return 'text-primary';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <section className="py-3">
      <div className="flex items-center justify-between mb-3 px-5">
        <h2 className="section-title">การแจ้งเตือนด่วน</h2>
        <button
          onClick={onViewAll}
          className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
        >
          ดูทั้งหมด <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Left Arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
        )}

        {/* Scrollable Container */}
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory px-5 pb-2"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {alerts.map((alert, index) => (
            <button
              key={alert.id}
              onClick={() => onAlertClick(alert.potId)}
              className={`${getCardClass(alert.type)} min-w-[200px] flex-shrink-0 animate-fade-in text-left hover:shadow-soft-lg transition-all cursor-pointer snap-start active:scale-[0.98]`}
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg bg-white/60 ${getIconColor(alert.type)}`}>
                  {getIcon(alert.icon)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{alert.title}</p>
                  <p className="text-xs text-muted-foreground">{alert.potName}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Right Arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        )}
      </div>

      {/* Scroll Indicator Dots */}
      <div className="flex justify-center gap-1.5 mt-3">
        {alerts.map((alert, index) => (
          <div
            key={alert.id}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              index === 0 ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default AlertCarousel;
