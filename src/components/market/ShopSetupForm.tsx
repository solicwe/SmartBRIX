import { useState } from 'react';
import { toast } from 'sonner';
import { PROVINCES, SHOP_LOGOS, saveShop, type Shop } from '@/lib/backend/market';

interface ShopSetupFormProps {
  ownerId: string;
  shop?: Shop;
  onSaved: (shop: Shop) => void;
  onCancel?: () => void;
}

// Open a shop, or edit it: name, logo, short description and province,
// the same fields marketplaces such as Shopee ask for on the shop profile.
const ShopSetupForm = ({ ownerId, shop, onSaved, onCancel }: ShopSetupFormProps) => {
  const [name, setName] = useState(shop?.name ?? '');
  const [logo, setLogo] = useState(shop?.logo ?? SHOP_LOGOS[0]);
  const [description, setDescription] = useState(shop?.description ?? '');
  const [province, setProvince] = useState(shop?.province ?? '');

  const submit = () => {
    try {
      const saved = saveShop(ownerId, { name, logo, description, province });
      toast.success(shop ? 'บันทึกข้อมูลร้านแล้ว' : 'เปิดร้านสำเร็จ', { description: shop ? undefined : 'สร้างสูตรแรกแล้วเปิดขายได้เลย' });
      onSaved(saved);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="premium-card p-5 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-foreground">{shop ? 'แก้ไขข้อมูลร้าน' : 'เปิดร้านขายสูตรของคุณ'}</h2>
        {!shop && <p className="text-sm text-muted-foreground">ตั้งร้านครั้งเดียว แล้วสูตรที่เปิดขายจะขึ้นในตลาดทันที</p>}
      </div>

      <div>
        <p className="text-sm font-medium text-foreground mb-2">โลโก้ร้าน</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="โลโก้ร้าน">
          {SHOP_LOGOS.map((l) => (
            <button
              key={l}
              role="radio"
              aria-checked={logo === l}
              onClick={() => setLogo(l)}
              className={`w-11 h-11 rounded-xl text-2xl flex items-center justify-center ${logo === l ? 'bg-primary/20 border-2 border-primary' : 'bg-muted'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-foreground">ชื่อร้าน *</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 40))}
          placeholder="เช่น สวนเมลอนบ้านไร่"
          className="mt-1.5 w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <span className="text-xs text-muted-foreground">{name.trim().length}/40 ตัวอักษร ชื่อต้องไม่ซ้ำร้านอื่น</span>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-foreground">จังหวัด *</span>
        <select
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="mt-1.5 w-full px-4 py-3 rounded-xl bg-muted border border-border focus:outline-none"
        >
          <option value="">เลือกจังหวัด</option>
          {PROVINCES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-foreground">แนะนำร้าน</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value.slice(0, 200))}
          rows={3}
          placeholder="ปลูกอะไร มีประสบการณ์แค่ไหน จุดเด่นของสูตร"
          className="mt-1.5 w-full px-4 py-3 rounded-xl bg-muted border border-border resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <span className="text-xs text-muted-foreground">{description.length}/200 ตัวอักษร</span>
      </label>

      <div className="flex gap-2">
        {onCancel && (
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-border font-medium text-foreground">
            ยกเลิก
          </button>
        )}
        <button onClick={submit} disabled={name.trim().length < 3 || !province} className="flex-1 btn-gradient disabled:opacity-50">
          {shop ? 'บันทึก' : 'เปิดร้าน'}
        </button>
      </div>
    </div>
  );
};

export default ShopSetupForm;
