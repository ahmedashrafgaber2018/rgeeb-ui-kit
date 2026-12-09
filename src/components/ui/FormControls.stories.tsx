import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { Label } from "./label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Slider } from "./slider";
import { Switch } from "./switch";
import { Textarea } from "./textarea";

function FormControls() {
  return (
    <div className="grid max-w-xl gap-6">
      <div className="grid gap-2">
        <Label htmlFor="email" required>
          Email / البريد الإلكتروني
        </Label>
        <Input id="email" type="email" placeholder="name@company.com" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="disabled">Disabled</Label>
        <Input id="disabled" disabled value="Read only" readOnly />
      </div>
      <div className="grid gap-2">
        <Label>Branch / الفرع</Label>
        <Select defaultValue="riyadh">
          <SelectTrigger>
            <SelectValue placeholder="Select a branch" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="riyadh">Riyadh — الرياض</SelectItem>
            <SelectItem value="jeddah">Jeddah — جدة</SelectItem>
            <SelectItem value="dammam">Dammam — الدمام</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="notes">Notes / ملاحظات</Label>
        <Textarea id="notes" placeholder="Write something…" />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="remember" defaultChecked />
        <Label htmlFor="remember">Remember me / تذكرني</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="notify" defaultChecked />
        <Label htmlFor="notify">Notifications / الإشعارات</Label>
      </div>
      <div className="grid gap-2">
        <Label>Threshold</Label>
        <Slider defaultValue={[40]} max={100} step={1} />
      </div>
    </div>
  );
}

const meta: Meta<typeof FormControls> = { title: "Components/Form controls", component: FormControls };
export default meta;

export const All: StoryObj<typeof FormControls> = {};
