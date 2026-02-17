"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useSettingsStore } from "@/stores/settings-store";
import type { WeightUnit } from "@/types";

const KG_INCREMENTS = [1, 2.5, 5];
const LBS_INCREMENTS = [2.5, 5, 10];

export function Preferences() {
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const weightIncrement = useSettingsStore((s) => s.weightIncrement);
  const autoSync = useSettingsStore((s) => s.autoSync);
  const setWeightUnit = useSettingsStore((s) => s.setWeightUnit);
  const setWeightIncrement = useSettingsStore((s) => s.setWeightIncrement);
  const setAutoSync = useSettingsStore((s) => s.setAutoSync);

  const increments = weightUnit === "lbs" ? LBS_INCREMENTS : KG_INCREMENTS;

  const handleUnitChange = (unit: WeightUnit) => {
    setWeightUnit(unit);
    // Reset increment to the default for the new unit
    if (unit === "lbs") {
      setWeightIncrement(5);
    } else {
      setWeightIncrement(2.5);
    }
  };

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-base">Units & Preferences</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm">Weight Unit</span>
          <div className="flex gap-1">
            <Button
              variant={weightUnit === "kg" ? "default" : "outline"}
              size="sm"
              className="h-8 min-w-12"
              onClick={() => handleUnitChange("kg")}
            >
              kg
            </Button>
            <Button
              variant={weightUnit === "lbs" ? "default" : "outline"}
              size="sm"
              className="h-8 min-w-12"
              onClick={() => handleUnitChange("lbs")}
            >
              lbs
            </Button>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <span className="text-sm">Weight Increment</span>
          <div className="flex gap-1">
            {increments.map((inc) => (
              <Button
                key={inc}
                variant={weightIncrement === inc ? "default" : "outline"}
                size="sm"
                className="h-8 min-w-12"
                onClick={() => setWeightIncrement(inc)}
              >
                {inc}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <label htmlFor="auto-sync" className="text-sm">
            Auto-sync to Sheets
          </label>
          <Switch
            id="auto-sync"
            checked={autoSync}
            onCheckedChange={setAutoSync}
          />
        </div>
      </CardContent>
    </Card>
  );
}
