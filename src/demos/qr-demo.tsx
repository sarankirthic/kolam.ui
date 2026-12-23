import { useRef, useState } from "react";
import { TbBolt, TbCoffee, TbHeart, TbPhotoPlus } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Field } from "@/components/ui/kolam/form";
import { Input } from "@/components/ui/kolam/input";
import { QRCode, type QRShape } from "@/components/ui/kolam/qr-code";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";

const icons = { heart: <TbHeart />, coffee: <TbCoffee />, bolt: <TbBolt /> };
const colors = [
  { name: "Ink", value: "#171717" },
  { name: "Blue", value: "#1d4ed8" },
  { name: "Green", value: "#166534" },
  { name: "Plum", value: "#86198f" },
  { name: "Rust", value: "#9a3412" },
];

export function QRDemo() {
  const [text, setText] = useState("https://example.com/kolam");
  const [logo, setLogo] = useState("heart");
  const [upload, setUpload] = useState("");
  const [shape, setShape] = useState<QRShape>("rounded");
  const [color, setColor] = useState(colors[0].value);
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <QRCode
        value={text || " "}
        size={220}
        shape={shape}
        color={color}
        logo={logo === "none" ? undefined : logo === "upload" ? upload : icons[logo as keyof typeof icons]}
        download="qr"
      />
      <div className="grid w-72 gap-4">
        <Field name="qr" label="Text or link" required>
          {(p) => <Input {...p} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} />}
        </Field>
        <div className="grid justify-items-start gap-2">
          <span className="text-sm font-medium">Middle</span>
          <div className="flex items-center gap-2">
            <ToggleGroup
              label="Middle"
              value={[logo]}
              onValueChange={([next]) => next && setLogo(next)}
              iconOnly
              options={[
                { value: "none", label: "Nothing", icon: <span className="text-[13px]">None</span> },
                { value: "heart", label: "Heart", icon: <TbHeart /> },
                { value: "coffee", label: "Coffee", icon: <TbCoffee /> },
                { value: "bolt", label: "Bolt", icon: <TbBolt /> },
              ]}
            />
            <Button variant="outline" size="sm" onClick={() => file.current!.click()}>
              <TbPhotoPlus />
              Logo
            </Button>
            <input
              ref={file}
              type="file"
              accept="image/*"
              hidden
              aria-label="Logo file"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                if (!picked) return;
                const reader = new FileReader();
                reader.onload = () => {
                  setUpload(reader.result as string);
                  setLogo("upload");
                };
                reader.readAsDataURL(picked);
                e.target.value = "";
              }}
            />
          </div>
        </div>
        <div className="grid justify-items-start gap-2">
          <span className="text-sm font-medium">Shape</span>
          <ToggleGroup
            label="Shape"
            value={[shape]}
            onValueChange={([next]) => next && setShape(next as QRShape)}
            options={[
              { value: "square", label: "Square" },
              { value: "rounded", label: "Rounded" },
              { value: "dots", label: "Dots" },
            ]}
          />
        </div>
        <div role="radiogroup" aria-label="Color" className="flex items-center gap-2.5">
          {colors.map((c) => (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-label={c.name}
              aria-checked={c.value === color}
              onClick={() => setColor(c.value)}
              className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(128_128_128/.5)] outline-offset-2 aria-checked:outline-2 aria-checked:outline-foreground"
              style={{ background: c.value }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
