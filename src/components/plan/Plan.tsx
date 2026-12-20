import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { differenceInDays } from "date-fns";
import {
  Beef,
  Camera,
  Coins,
  Compass,
  Crown,
  Drama,
  Flower2,
  House,
  Loader2,
  Mountain,
  Music,
  PlaneLanding,
  PlaneTakeoff,
  Salad,
  User,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { OptionCard } from "@/components/OptionCard";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { TripPlanningLoadingList } from "@/components/TripPlanningLoadingList";
import { LocationCombobox } from "@/components/plan/LocationCombobox";
import { toast } from "@/hooks/use-toast";
import {
  canonicalMalaysiaPlace,
  MALAYSIA_FEDERAL_TERRITORIES,
  MALAYSIA_STATES,
  mentionsMalaysia,
} from "@/lib/malaysia";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";

// Comprehensive list of Malaysian locations
const malaysianLocations = {
  states: MALAYSIA_STATES,
  federalTerritories: MALAYSIA_FEDERAL_TERRITORIES,
};

// Every state and federal territory, offered as suggestions for From/To.
const allPlaceOptions = [
  ...malaysianLocations.states,
  ...malaysianLocations.federalTerritories,
];

// Rules live in src/lib/malaysia.ts (see RULES.md).
const isMalaysianLocation = (location: string): boolean =>
  mentionsMalaysia(location);

// Custom error messages
const locationErrorMessage =
  "Please enter a valid Malaysian location (Preferrably & Only Federal Territories / States). Some examples include: Kuala Lumpur, Penang, or any Malaysian State / Federal Territories.";

// Enhanced form schema with custom validation
const formSchema = z.object({
  from: z
    .string()
    .min(2, { message: "From location is required" })
    .refine((val) => isMalaysianLocation(val), {
      message: locationErrorMessage,
    }),
  to: z
    .string()
    .min(2, { message: "To location is required" })
    .refine((val) => isMalaysianLocation(val), {
      message: locationErrorMessage,
    }),
  dateRange: z
    .object({
      from: z.date(),
      to: z.date(),
    })
    .refine(
      (data) => {
        if (!data?.from || !data?.to) return false;
        const days = differenceInDays(data.to, data.from);
        return days >= 1 && days <= 10;
      },
      {
        message: "Trip duration must be between 1 and 10 days",
      }
    ),
  budget: z.enum(["Budget", "Moderate", "Luxury"]),
  travelingWith: z.enum(["Solo", "Couple", "Family", "Friends"]),
  pace: z.enum(["Relaxed", "Balanced", "Packed"]),
  activities: z
    .array(
      z.enum(["Sight seeing", "Adventure", "Cultural experiences", "Nightlife"])
    )
    .min(1, { message: "Select at least one activity" }),
  foodPreferences: z
    .array(z.enum(["Local cuisine", "Vegan", "Keto"]))
    .min(1, { message: "Select at least one food preference" }),
  interests: z.string().optional(),
  mustSeeDestinations: z.string().optional(),
});

export default function Plan() {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const router = useRouter();
  const [step, setStep] = useState(0);
  const STEP_NAMES = ["Where, when & pace", "Who & budget", "Your style"];
  // Fields that must be valid before moving past each step.
  const STEP_FIELDS: (keyof z.infer<typeof formSchema>)[][] = [
    ["from", "to", "dateRange"],
    ["budget", "travelingWith"],
  ];
  const goNext = async () => {
    const ok = await form.trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(2, s + 1));
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      from: "",
      to: "",
      dateRange: {
        from: new Date(),
        to: new Date(new Date().setDate(new Date().getDate() + 7)),
      },
      budget: undefined,
      travelingWith: undefined,
      pace: "Balanced",
      activities: [],
      foodPreferences: [],
      interests: "",
      mustSeeDestinations: "",
    },
  });

  // Function to get location suggestions
  const getSuggestions = (input: string) => {
    const searchTerm = input.toLowerCase();
    const allLocations = [
      ...malaysianLocations.states,
      ...malaysianLocations.federalTerritories,
      // ...malaysianLocations.majorCities,
      // ...malaysianLocations.touristDestinations,
    ];

    return allLocations
      .filter((location) => location.toLowerCase().includes(searchTerm))
      .slice(0, 5); // Limit to 5 suggestions
  };

  // Handle input change for location fields
  const handleLocationInput = (input: string, field: "from" | "to") => {
    const newSuggestions = getSuggestions(input);
    setSuggestions(newSuggestions);
    form.setValue(field, input);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);

    try {
      // Additional validation before submission
      if (
        !isMalaysianLocation(values.from) ||
        !isMalaysianLocation(values.to)
      ) {
        toast({
          title: "Invalid Location",
          description: locationErrorMessage,
        });
        setIsLoading(false);
        return;
      }

      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          from: canonicalMalaysiaPlace(values.from),
          to: canonicalMalaysiaPlace(values.to),
        }),
      });

      if (!response.ok) throw new Error("Failed to generate trip");

      const data = await response.json();
      if (data.success) {
        router.push(`/trip/${data.slug}`);
      } else {
        toast({
          title: "Error generating itinerary",
          description: data.error,
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "An unknown error occurred";
      toast({
        title: "Error generating itinerary",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-8 py-4 md:py-6">
      <Card className="border-0 brand-gradient text-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-4xl font-bold">
            Plan Your Malaysian Adventure
          </CardTitle>
          <CardDescription className="text-lg text-white/80">
            Discover the wonders of Malaysia with our AI-powered travel planner
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Compass className="mr-2" /> Plan Your Trip
          </CardTitle>
          <CardDescription>
            Fill in your travel preferences to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            const w = form.watch();
            const days =
              w.dateRange?.from && w.dateRange?.to
                ? differenceInDays(w.dateRange.to, w.dateRange.from) + 1
                : null;
            const parts = [
              w.from && w.to ? `${w.from} to ${w.to}` : "Where to?",
              days ? `${days} day${days > 1 ? "s" : ""}` : null,
              w.budget || null,
              w.travelingWith || null,
              w.pace || null,
            ].filter(Boolean);
            return (
              <div className="mb-6 rounded-lg border bg-muted/40 p-4 text-sm">
                <p className="font-semibold">
                  Step {step + 1} of 3 · {STEP_NAMES[step]}
                </p>
                <p className="mt-1 text-muted-foreground">{parts.join(" · ")}</p>
              </div>
            );
          })()}
          <Form {...form}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                // Enter in an early step moves on instead of submitting the trip.
                if (step === 2) form.handleSubmit(onSubmit)(e);
                else goNext();
              }}
              className="space-y-8"
            >
              {step === 0 && (
              <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Recommended Trips from Travelify
                </p>
                <div className="flex flex-wrap gap-2">
                {[
                  { label: "Weekend in Penang", from: "Kuala Lumpur", to: "Penang" },
                  { label: "Langkawi beach break", from: "Kuala Lumpur", to: "Langkawi" },
                  { label: "Melaka heritage walk", from: "Kuala Lumpur", to: "Melaka" },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      form.setValue("from", preset.from, { shouldValidate: true });
                      form.setValue("to", preset.to, { shouldValidate: true });
                    }}
                    className="rounded-full border bg-background px-3 py-1 text-sm hover:bg-accent"
                  >
                    {preset.label}
                  </button>
                ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="from"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <PlaneTakeoff className="absolute left-3 top-1/2 z-10 pointer-events-none -translate-y-1/2 transform text-gray-400" />
                          <LocationCombobox
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            placeholder="Enter Malaysian location"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="to"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>To</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <PlaneLanding className="absolute left-3 top-1/2 z-10 pointer-events-none -translate-y-1/2 transform text-gray-400" />
                          <LocationCombobox
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            placeholder="Enter Malaysian destination"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dateRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date Range</FormLabel>
                      <FormControl>
                        <DatePickerWithRange
                          className="w-full"
                          value={field.value}
                          onChange={(newValue) => {
                            if (newValue && newValue?.from && newValue?.to) {
                              field.onChange(newValue);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="pace"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trip Pace</FormLabel>
                    <div className="grid grid-cols-3 gap-4">
                      <OptionCard
                        icon={User}
                        label="Relaxed"
                        isSelected={field.value === "Relaxed"}
                        onClick={() => field.onChange("Relaxed")}
                      />
                      <OptionCard
                        icon={Camera}
                        label="Balanced"
                        isSelected={field.value === "Balanced"}
                        onClick={() => field.onChange("Balanced")}
                      />
                      <OptionCard
                        icon={Mountain}
                        label="Packed"
                        isSelected={field.value === "Packed"}
                        onClick={() => field.onChange("Packed")}
                      />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Relaxed = fewer stops per day, Packed = see as much as possible.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              </div>
              )}

              {step === 1 && (
              <div className="space-y-8">
              <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget</FormLabel>
                    <div className="grid grid-cols-3 gap-4">
                      <OptionCard
                        icon={Wallet}
                        label="Budget"
                        isSelected={field.value === "Budget"}
                        onClick={() => field.onChange("Budget")}
                      />
                      <OptionCard
                        icon={Coins}
                        label="Moderate"
                        isSelected={field.value === "Moderate"}
                        onClick={() => field.onChange("Moderate")}
                      />
                      <OptionCard
                        icon={Crown}
                        label="Luxury"
                        isSelected={field.value === "Luxury"}
                        onClick={() => field.onChange("Luxury")}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="travelingWith"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Traveling with</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <OptionCard
                        icon={User}
                        label="Solo"
                        isSelected={field.value === "Solo"}
                        onClick={() => field.onChange("Solo")}
                      />
                      <OptionCard
                        icon={Flower2}
                        label="Couple"
                        isSelected={field.value === "Couple"}
                        onClick={() => field.onChange("Couple")}
                      />
                      <OptionCard
                        icon={House}
                        label="Family"
                        isSelected={field.value === "Family"}
                        onClick={() => field.onChange("Family")}
                      />
                      <OptionCard
                        icon={Users}
                        label="Friends"
                        isSelected={field.value === "Friends"}
                        onClick={() => field.onChange("Friends")}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              </div>
              )}
              {step === 2 && (
              <div className="space-y-8">
              <FormField
                control={form.control}
                name="activities"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activities interested</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <OptionCard
                        icon={Camera}
                        label="Sight seeing"
                        isSelected={field.value.includes("Sight seeing")}
                        onClick={() => {
                          const updatedValue = field.value.includes(
                            "Sight seeing"
                          )
                            ? field.value.filter((v) => v !== "Sight seeing")
                            : [...field.value, "Sight seeing"];
                          field.onChange(updatedValue);
                        }}
                      />
                      <OptionCard
                        icon={Mountain}
                        label="Adventure"
                        isSelected={field.value.includes("Adventure")}
                        onClick={() => {
                          const updatedValue = field.value.includes("Adventure")
                            ? field.value.filter((v) => v !== "Adventure")
                            : [...field.value, "Adventure"];
                          field.onChange(updatedValue);
                        }}
                      />
                      <OptionCard
                        icon={Drama}
                        label="Cultural experiences"
                        isSelected={field.value.includes(
                          "Cultural experiences"
                        )}
                        onClick={() => {
                          const updatedValue = field.value.includes(
                            "Cultural experiences"
                          )
                            ? field.value.filter(
                                (v) => v !== "Cultural experiences"
                              )
                            : [...field.value, "Cultural experiences"];
                          field.onChange(updatedValue);
                        }}
                      />
                      <OptionCard
                        icon={Music}
                        label="Nightlife"
                        isSelected={field.value.includes("Nightlife")}
                        onClick={() => {
                          const updatedValue = field.value.includes("Nightlife")
                            ? field.value.filter((v) => v !== "Nightlife")
                            : [...field.value, "Nightlife"];
                          field.onChange(updatedValue);
                        }}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="foodPreferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Food preferences</FormLabel>
                    <div className="grid grid-cols-3 gap-4">
                      <OptionCard
                        icon={Utensils}
                        label="Local cuisine"
                        isSelected={field.value.includes("Local cuisine")}
                        onClick={() => {
                          const updatedValue = field.value.includes(
                            "Local cuisine"
                          )
                            ? field.value.filter((v) => v !== "Local cuisine")
                            : [...field.value, "Local cuisine"];
                          field.onChange(updatedValue);
                        }}
                      />
                      <OptionCard
                        icon={Salad}
                        label="Vegan"
                        isSelected={field.value.includes("Vegan")}
                        onClick={() => {
                          const updatedValue = field.value.includes("Vegan")
                            ? field.value.filter((v) => v !== "Vegan")
                            : [...field.value, "Vegan"];
                          field.onChange(updatedValue);
                        }}
                      />
                      <OptionCard
                        icon={Beef}
                        label="Keto"
                        isSelected={field.value.includes("Keto")}
                        onClick={() => {
                          const updatedValue = field.value.includes("Keto")
                            ? field.value.filter((v) => v !== "Keto")
                            : [...field.value, "Keto"];
                          field.onChange(updatedValue);
                        }}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="interests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Other Interests</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="*Optional* Enter your interests (e.g., history, food, nature)"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mustSeeDestinations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Must-See Destinations</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="*Optional* Enter must-see destinations (e.g., Petronas Towers, Batu Caves)"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              </div>
              )}
              <div className="flex items-center justify-between gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                >
                  Back
                </Button>
                {step < 2 && (
                  <Button type="button" onClick={goNext}>
                    Next
                  </Button>
                )}
              </div>
              {step === 2 && (
              <div className="flex flex-col items-center gap-4">
                <RainbowButton type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Plan My Trip"
                  )}
                </RainbowButton>
              </div>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>

      <Dialog
        open={isLoading}
        onOpenChange={(open) => {
          if (isLoading) return;
          setIsLoading(open);
        }}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Building Your Itinerary</DialogTitle>
            <DialogDescription>
              We’re checking the route, picking stops and estimating ringgit costs.
            </DialogDescription>
          </DialogHeader>
          <TripPlanningLoadingList />
        </DialogContent>
      </Dialog>
    </div>
  );
}
