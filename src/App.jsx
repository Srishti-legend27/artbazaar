import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, MeshReflectorMaterial, OrbitControls, useTexture } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Plus,
  Image as ImageIcon,
  Search,
  LogIn,
  User,
  Upload,
  Store,
  X,
  Star,
  Check,
  Trash2,
  Menu,
  LogOut,
  Palette,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Textarea } from "./components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { Badge } from "./components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./components/ui/sheet";

// -----------------------------
// Utilities & Mock Persistence
// -----------------------------
const STORAGE_KEYS = {
  USER: "artbazaar_user",
  PRODUCTS: "artbazaar_products",
  CART: "artbazaar_cart",
  ORDERS: "artbazaar_orders",
};

const seedProducts = [
  {
    id: "p1",
    title: "Monsoon Musings",
    price: 2499,
    artist: "A. Verma",
    rating: 4.7,
    tags: ["oil", "canvas", "nature"],
    description: "Oil on canvas — a quiet hymn to rains over the Ghats.",
    image: "data:image/svg+xml;utf8,\
      <svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>\
        <defs>\
          <linearGradient id='g' x1='0' x2='1' y1='0' y2='1'>\
            <stop offset='0%' stop-color='%230a2540'/>\
            <stop offset='100%' stop-color='%231b5e8f'/>\
          </linearGradient>\
        </defs>\
        <rect fill='url(%23g)' width='100%' height='100%'/>\
        <circle cx='400' cy='320' r='180' fill='rgba(255,255,255,0.08)'/>\
        <text x='50%' y='92%' dominant-baseline='middle' text-anchor='middle' font-size='36' fill='white' opacity='0.65'>Monsoon Musings</text>\
      </svg>",
  },
  {
    id: "p2",
    title: "Neon Ganesha",
    price: 1899,
    artist: "K. Rao",
    rating: 4.9,
    tags: ["digital", "mythology"],
    description: "Synthwave-inspired deity portrait in vibrant neons.",
    image:
      "data:image/svg+xml;utf8,\
      <svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>\
        <defs>\
          <radialGradient id='rg' cx='50%' cy='50%' r='60%'>\
            <stop offset='0%' stop-color='%23ff64d6'/>\
            <stop offset='100%' stop-color='%230d0221'/>\
          </radialGradient>\
        </defs>\
        <rect fill='url(%23rg)' width='100%' height='100%'/>\
        <rect x='60' y='60' width='680' height='480' rx='24' fill='rgba(255,255,255,0.06)'/>\
        <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='44' fill='white' opacity='0.9'>Neon Ganesha</text>\
      </svg>",
  },
  {
    id: "p3",
    title: "Kite City",
    price: 999,
    artist: "M. Khan",
    rating: 4.5,
    tags: ["ink", "minimal"],
    description: "Aerial minimalism — ink on textured paper.",
    image:
      "data:image/svg+xml;utf8,\
      <svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>\
        <rect fill='%23f7f7fb' width='100%' height='100%'/>\
        <path d='M100 520 C 300 300, 500 300, 700 520' stroke='%23000000' stroke-width='3' fill='none'/>\
        <polygon points='400,160 420,200 400,240 380,200' fill='%23000000'/>\
        <text x='50%' y='92%' dominant-baseline='middle' text-anchor='middle' font-size='36' fill='%23000' opacity='0.55'>Kite City</text>\
      </svg>",
  },
];

function loadLS(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function saveLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// -----------------------------
// 3D Hero — "Soot-like" reflective art panel
// -----------------------------
function WobblePanel({ textureUrl }) {
  const mesh = useRef();
  const [tex] = useTexture([textureUrl]);
  const t0 = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() + t0.current;
    if (mesh.current) {
      mesh.current.rotation.x = Math.sin(t / 3) * 0.12 - 0.2;
      mesh.current.rotation.y = Math.cos(t / 2.5) * 0.25;
      mesh.current.position.y = Math.sin(t / 2) * 0.06;
    }
  });

  return (
    <group>
      <mesh ref={mesh} castShadow receiveShadow>
        <planeGeometry args={[2.6, 1.6, 64, 64]} />
        <meshPhysicalMaterial
          map={tex}
          clearcoat={1}
          clearcoatRoughness={0.1}
          roughness={0.25}
          metalness={0.1}
          envMapIntensity={1.2}
        />
      </mesh>
      {/* Glassy floor to achieve soft mirror reflection */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.05, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <MeshReflectorMaterial
          blur={[400, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={25}
          roughness={0.45}
          depthScale={0.6}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.25}
          metalness={0.2}
          mirror={0.7}
          color="#0b1020"
        />
      </mesh>
    </group>
  );
}

function Hero3D({ textureUrl }) {
  return (
    <div className="relative w-full h-[420px] md:h-[520px] rounded-2xl overflow-hidden shadow-2xl">
      <Canvas shadows camera={{ position: [0, 0.6, 3.4], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight castShadow position={[4, 6, 5]} intensity={1.2} />
        <WobblePanel textureUrl={textureUrl} />
        <Environment preset="city" />
        <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2.1} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
      <div className="absolute bottom-6 left-6 text-white space-y-2">
        <div className="flex items-center gap-2 text-sm uppercase tracking-widest opacity-90"><Palette className="h-4 w-4"/> Curated Drop</div>
        <h1 className="text-3xl md:text-5xl font-bold leading-tight">Discover, Collect & Sell Art</h1>
        <p className="max-w-xl text-white/90 text-sm md:text-base">A creative marketplace with a reflective 3D stage — upload your work, reach collectors, and buy pieces you love.</p>
      </div>
    </div>
  );
}

// -----------------------------
// UI Helpers
// -----------------------------
function Rating({ value }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-1" aria-label={`Rating ${value}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < full ? "fill-yellow-400 stroke-yellow-400" : "opacity-30"}`} />
      ))}
      <span className="ml-1 text-xs text-muted-foreground">{value.toFixed(1)}</span>
    </div>
  );
}

function currencyINR(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
}

// -----------------------------
// Main App
// -----------------------------
export default function App() {
  const [user, setUser] = useState(() => loadLS(STORAGE_KEYS.USER, { name: "Guest", role: "buyer" }));
  const [products, setProducts] = useState(() => loadLS(STORAGE_KEYS.PRODUCTS, seedProducts));
  const [cart, setCart] = useState(() => loadLS(STORAGE_KEYS.CART, []));
  const [orders, setOrders] = useState(() => loadLS(STORAGE_KEYS.ORDERS, []));
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => saveLS(STORAGE_KEYS.USER, user), [user]);
  useEffect(() => saveLS(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveLS(STORAGE_KEYS.CART, cart), [cart]);
  useEffect(() => saveLS(STORAGE_KEYS.ORDERS, orders), [orders]);

  const filtered = useMemo(() => {
    if (!q.trim()) return products;
    const s = q.toLowerCase();
    return products.filter((p) => [p.title, p.artist, p.tags.join(" ")].join(" ").toLowerCase().includes(s));
  }, [q, products]);

  const addToCart = (p) => {
    setCart((c) => {
      const prev = c.find((i) => i.id === p.id);
      if (prev) return c.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { ...p, qty: 1 }];
    });
  };

  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.id !== id));
  const updateQty = (id, qty) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)));

  const total = cart.reduce((sum, i) => sum + i.qty * i.price, 0);

  const checkout = () => {
    if (!cart.length) return;
    const order = {
      id: "ord_" + Math.random().toString(36).slice(2, 9),
      items: cart,
      total,
      buyer: user.name,
      ts: new Date().toISOString(),
    };
    setOrders((o) => [order, ...o]);
    setCart([]);
    alert("Payment simulated ✅ — Order placed!");
  };

  const onUpload = (e, form, reset) => {
    e.preventDefault();
    const fd = new FormData(form.current);
    const title = fd.get("title");
    const price = parseInt(fd.get("price") || "0", 10);
    const description = fd.get("description");
    const artist = user.name || "Unknown";
    const tags = (fd.get("tags") || "").toString().split(",").map((t) => t.trim()).filter(Boolean);
    const file = fd.get("image");
    if (!title || !price || !file || !file.size) return alert("Please fill all required fields and add an image.");

    const reader = new FileReader();
    reader.onload = () => {
      const prod = {
        id: "p_" + Math.random().toString(36).slice(2, 9),
        title,
        price,
        artist,
        rating: 4 + Math.random(),
        tags,
        description,
        image: reader.result,
      };
      setProducts((ps) => [prod, ...ps]);
      reset();
      alert("Artwork published!");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <header className="sticky top-0 z-50 backdrop-blur bg-white/70 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <button className="md:hidden" onClick={() => setMenuOpen((m) => !m)} aria-label="Toggle menu"><Menu/></button>
          <div className="flex items-center gap-2 font-bold text-xl">
            <span className="inline-flex h-8 w-8 rounded-xl bg-black text-white items-center justify-center">A</span>
            ArtBazaar
          </div>
          <div className="flex-1" />

          <div className="hidden md:flex items-center gap-2">
            <div className="relative">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search art, artists, tags…" className="pl-9 w-[280px]" />
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </div>
            <RoleSwitcher user={user} setUser={setUser} />
            <CartSheet cart={cart} updateQty={updateQty} removeFromCart={removeFromCart} total={total} checkout={checkout} />
            <ProfileMenu user={user} setUser={setUser} />
          </div>

          {/* Mobile quick actions */}
          <div className="md:hidden flex items-center gap-2 ml-auto">
            <CartSheet cart={cart} updateQty={updateQty} removeFromCart={removeFromCart} total={total} checkout={checkout} />
            <ProfileMenu user={user} setUser={setUser} />
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="md:hidden border-t">
              <div className="p-3 flex items-center gap-2">
                <div className="relative flex-1">
                  <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search art, artists, tags…" className="pl-9" />
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                </div>
                <RoleSwitcher user={user} setUser={setUser} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-10">
        <Hero3D textureUrl={products[0]?.image || seedProducts[0].image} />

        <section className="grid md:grid-cols-3 gap-6">
          <Card className="col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2"><Store className="h-5 w-5"/> Marketplace</CardTitle>
              <span className="text-sm text-muted-foreground">{filtered.length} items</span>
            </CardHeader>
            <CardContent>
              <div className="grid xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((p) => (
                  <ProductCard key={p.id} p={p} addToCart={addToCart} />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5"/> Publish your art</CardTitle>
            </CardHeader>
            <CardContent>
              <PublishForm user={user} onUpload={onUpload} />
            </CardContent>
          </Card>
        </section>

        <OrdersPanel orders={orders} />
      </main>

      <footer className="border-t">
        <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© {new Date().getFullYear()} ArtBazaar — Built with ♥</div>
          <div className="flex items-center gap-4">
            <a className="hover:underline" href="#about">About</a>
            <a className="hover:underline" href="#terms">Terms</a>
            <a className="hover:underline" href="#privacy">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// -----------------------------
// Components
// -----------------------------
function RoleSwitcher({ user, setUser }) {
  const next = user.role === "buyer" ? "artist" : "buyer";
  return (
    <Button variant="secondary" onClick={() => setUser({ ...user, role: next })} title="Switch role">
      {user.role === "buyer" ? "Buyer" : "Artist"}
    </Button>
  );
}

function ProfileMenu({ user, setUser }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(user.name);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline"><User className="h-4 w-4 mr-2"/>{user.name === "Guest" ? "Sign In" : user.name}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><LogIn className="h-5 w-5"/> Your Profile</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your display name" />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Role: {user.role}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <Button onClick={() => { setUser({ ...user, name: name || "Guest" }); setOpen(false); }}>Save</Button>
            <Button variant="destructive" onClick={() => { setUser({ name: "Guest", role: "buyer" }); }}> <LogOut className="h-4 w-4 mr-2"/> Reset </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProductCard({ p, addToCart }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="overflow-hidden group">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={p.image} alt={p.title} className="object-cover w-full h-full group-hover:scale-[1.03] transition-transform duration-300" />
        <div className="absolute top-2 left-2 flex gap-2">
          <Badge className="bg-black/70 text-white">{p.tags[0] || "art"}</Badge>
        </div>
      </div>
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-semibold leading-tight">{p.title}</div>
            <div className="text-sm text-muted-foreground">by {p.artist}</div>
          </div>
          <div className="font-bold">{currencyINR(p.price)}</div>
        </div>
        <div className="mt-2"><Rating value={p.rating} /></div>
        <div className="mt-3 flex items-center gap-2">
          <Button className="flex-1" onClick={() => addToCart(p)}><ShoppingCart className="h-4 w-4 mr-2"/> Add</Button>
          <Button variant="outline" onClick={() => setOpen(true)}>View</Button>
        </div>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{p.title}</DialogTitle>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-4">
            <img src={p.image} alt={p.title} className="w-full h-full object-cover rounded-xl" />
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">by {p.artist}</div>
              <Rating value={p.rating} />
              <p className="text-sm leading-relaxed">{p.description}</p>
              <div className="flex flex-wrap gap-2">
                {p.tags.map((t) => <Badge key={t} variant="secondary">#{t}</Badge>)}
              </div>
              <div className="flex items-center justify-between pt-2">
                <div className="text-2xl font-bold">{currencyINR(p.price)}</div>
                <Button onClick={() => { addToCart(p); setOpen(false); }}><ShoppingCart className="h-4 w-4 mr-2"/> Add to Cart</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function PublishForm({ user, onUpload }) {
  const formRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const reset = () => {
    if (!formRef.current) return;
    formRef.current.reset();
    setPreview(null);
  };

  return (
    <form ref={formRef} onSubmit={(e) => onUpload(e, formRef, reset)} className="space-y-3">
      {user.role !== "artist" && (
        <div className="text-sm text-muted-foreground border rounded-lg p-3">Switch role to <strong>Artist</strong> (top bar) to publish with your name. You can still upload as Guest.</div>
      )}
      <div className="space-y-2">
        <Label>Artwork Title *</Label>
        <Input name="title" placeholder="e.g., Midnight Rickshaw" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Price (INR) *</Label>
          <Input type="number" name="price" min={1} placeholder="1999" required />
        </div>
        <div className="space-y-2">
          <Label>Tags (comma separated)</Label>
          <Input name="tags" placeholder="digital, city, night" />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea name="description" placeholder="Tell collectors about the story and medium…" />
      </div>
      <div className="space-y-2">
        <Label>Image *</Label>
        <div className="flex items-center gap-3">
          <Input type="file" name="image" accept="image/*" onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return setPreview(null);
            const reader = new FileReader();
            reader.onload = () => setPreview(reader.result);
            reader.readAsDataURL(file);
          }} required />
          <Badge variant="secondary" className="hidden sm:inline-flex">JPG/PNG, &lt; 10MB</Badge>
        </div>
        {preview && (
          <div className="mt-2 relative">
            <img src={preview} alt="preview" className="w-full h-48 object-cover rounded-xl border" />
            <Button type="button" variant="outline" size="sm" className="absolute top-2 right-2" onClick={() => setPreview(null)}><X className="h-4 w-4 mr-1"/>Clear</Button>
          </div>
        )}
      </div>
      <Button type="submit" className="w-full"><Plus className="h-4 w-4 mr-2"/> Publish</Button>
    </form>
  );
}

function OrdersPanel({ orders }) {
  if (!orders.length) return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground">No orders yet. Add items to cart and complete checkout to see them here.</div>
      </CardContent>
    </Card>
  );
  return (
    <Card id="orders">
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="p-3 border rounded-xl bg-white flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="font-semibold">Order {o.id}</div>
              <div className="text-sm text-muted-foreground">{new Date(o.ts).toLocaleString()}</div>
              <div className="text-sm">{o.items.length} item(s) • <span className="font-medium">{currencyINR(o.total)}</span></div>
            </div>
            <div className="flex -space-x-2">
              {o.items.slice(0, 4).map((i) => (
                <img key={i.id} src={i.image} className="w-10 h-10 rounded-lg border bg-white object-cover"/>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function CartSheet({ cart, updateQty, removeFromCart, total, checkout }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline"><ShoppingCart className="h-4 w-4 mr-2"/> Cart ({cart.reduce((n, i) => n + i.qty, 0)})</Button>
      </SheetTrigger>
      <SheetContent className="w-[420px] sm:w-[480px]">
        <SheetHeader>
          <SheetTitle>Your Cart</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-3">
          {cart.length === 0 && (
            <div className="text-sm text-muted-foreground">Your cart is empty.</div>
          )}
          {cart.map((i) => (
            <div key={i.id} className="flex items-center gap-3 p-2 border rounded-xl">
              <img src={i.image} className="w-16 h-16 rounded-lg object-cover"/>
              <div className="flex-1">
                <div className="font-medium leading-tight">{i.title}</div>
                <div className="text-xs text-muted-foreground">{currencyINR(i.price)}</div>
                <div className="mt-1 flex items-center gap-2">
                  <Input type="number" className="w-20 h-8" value={i.qty} min={1} onChange={(e) => updateQty(i.id, parseInt(e.target.value || "1", 10))} />
                  <Button variant="ghost" size="icon" onClick={() => removeFromCart(i.id)}><Trash2 className="h-4 w-4"/></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 border-t pt-4 flex items-center justify-between">
          <div className="text-lg font-semibold">Total</div>
          <div className="text-lg font-bold">{currencyINR(total)}</div>
        </div>
        <Button className="w-full mt-4" disabled={!cart.length} onClick={checkout}><Check className="h-4 w-4 mr-2"/> Checkout</Button>
      </SheetContent>
    </Sheet>
  );
}
