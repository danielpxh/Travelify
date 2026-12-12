import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { differenceInDays } from "date-fns";
import { Loader2, Compass } from "lucide-react";
import {
  FaPlaneDeparture,
  FaPlaneArrival,
  FaWallet,
  FaDollarSign,
  FaGem,
  FaUser,
  FaUsers,
  FaCamera,
  FaMountain,
  FaTheaterMasks,
  FaGlassCheers,
  FaUtensilSpoon,
  FaCarrot,
  FaBacon,
} from "react-icons/fa";
import { MdFamilyRestroom } from "react-icons/md";
import { TbFriends } from "react-icons/tb";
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
import { AIProviderSelect } from "@/components/ai/AIProviderSelect";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { TripPlanningLoadingList } from "@/components/TripPlanningLoadingList";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";

// Comprehensive list of Malaysian locations
const malaysianLocations = {
  states: [
    "Johor",
    "Kedah",
    "Kelantan",
    "Melaka",
    "Negeri Sembilan",
    "Pahang",
    "Perak",
    "Perlis",
    "Penang", 
    "Sabah",
    "Sarawak",
    "Selangor",
    "Terengganu",
  ],
  federalTerritories: ["Kuala Lumpur", "Putrajaya", "Labuan"],
  // majorCities: [
  //   "Alor Setar",
  //   "George Town",
  //   "Ipoh",
  //   "Iskandar Puteri",
  //   "Johor Bahru",
  //   "Kota Bharu",
  //   "Kota Kinabalu",
  //   "Kuching",
  //   "Malacca City",
  //   "Miri",
  //   "Petaling Jaya",
  //   "Shah Alam",
  //   "Subang Jaya",
  // ],
  // touristDestinations: [
  //   "Batu Caves",
  //   "Cameron Highlands",
  //   "Genting Highlands",
  //   "Kinabalu Park",
  //   "Langkawi",
  //   "Mulu Caves",
  //   "Pangkor Island",
  //   "Perhentian Islands",
  //   "Petronas Towers",
  //   "Redang Island",
  //   "Sepang",
  //   "Taman Negara",
  //   "Tioman Island",
  // ],
};

// Helper function to check if a location is Malaysia-related
const isMalaysianLocation = (location: string): boolean => {
  const searchTerm = location.toLowerCase().trim();

  // Check if the location contains "Malaysia" directly
  if (searchTerm.includes("malaysia")) return true;

  // Check against all location categories
  return Object.values(malaysianLocations).some((category) =>
    category.some(
      (place) =>
        searchTerm.includes(place.toLowerCase()) ||
        place.toLowerCase().includes(searchTerm)
    )
  );
};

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
  const [provider, setProvider] = useState("gemini");
  const router = useRouter();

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
        body: JSON.stringify({ ...values, provider }),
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="from"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <FaPlaneDeparture className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <Input
                            className="pl-10"
                            placeholder="Enter Malaysian location"
                            {...field}
                            onChange={(e) =>
                              handleLocationInput(e.target.value, "from")
                            }
                            list="fromLocations"
                          />
                          <datalist id="fromLocations">
                            {suggestions.map((suggestion, index) => (
                              <option key={index} value={suggestion} />
                            ))}
                          </datalist>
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
                          <FaPlaneArrival className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <Input
                            className="pl-10"
                            placeholder="Enter Malaysian destination"
                            {...field}
                            onChange={(e) =>
                              handleLocationInput(e.target.value, "to")
                            }
                            list="toLocations"
                          />
                          <datalist id="toLocations">
                            {suggestions.map((suggestion, index) => (
                              <option key={index} value={suggestion} />
                            ))}
                          </datalist>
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
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget</FormLabel>
                    <div className="grid grid-cols-3 gap-4">
                      <OptionCard
                        icon={FaWallet}
                        label="Budget"
                        isSelected={field.value === "Budget"}
                        onClick={() => field.onChange("Budget")}
                      />
                      <OptionCard
                        icon={FaDollarSign}
                        label="Moderate"
                        isSelected={field.value === "Moderate"}
                        onClick={() => field.onChange("Moderate")}
                      />
                      <OptionCard
                        icon={FaGem}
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
                        icon={FaUser}
                        label="Solo"
                        isSelected={field.value === "Solo"}
                        onClick={() => field.onChange("Solo")}
                      />
                      <OptionCard
                        icon={TbFriends}
                        label="Couple"
                        isSelected={field.value === "Couple"}
                        onClick={() => field.onChange("Couple")}
                      />
                      <OptionCard
                        icon={MdFamilyRestroom}
                        label="Family"
                        isSelected={field.value === "Family"}
                        onClick={() => field.onChange("Family")}
                      />
                      <OptionCard
                        icon={FaUsers}
                        label="Friends"
                        isSelected={field.value === "Friends"}
                        onClick={() => field.onChange("Friends")}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activities"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activities interested</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <OptionCard
                        icon={FaCamera}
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
                        icon={FaMountain}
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
                        icon={FaTheaterMasks}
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
                        icon={FaGlassCheers}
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
                        icon={FaUtensilSpoon}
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
                        icon={FaCarrot}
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
                        icon={FaBacon}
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
                name="pace"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trip pace</FormLabel>
                    <div className="grid grid-cols-3 gap-4">
                      <OptionCard
                        icon={FaUser}
                        label="Relaxed"
                        isSelected={field.value === "Relaxed"}
                        onClick={() => field.onChange("Relaxed")}
                      />
                      <OptionCard
                        icon={FaCamera}
                        label="Balanced"
                        isSelected={field.value === "Balanced"}
                        onClick={() => field.onChange("Balanced")}
                      />
                      <OptionCard
                        icon={FaMountain}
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

              <div className="flex flex-col items-center gap-4">
                <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-4 py-2">
                  <AIProviderSelect value={provider} onChange={setProvider} />
                </div>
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
            <DialogTitle>Planning your epic adventure! 🚀</DialogTitle>
            <DialogDescription>
              Hang tight while we curate the perfect trip for you!
            </DialogDescription>
          </DialogHeader>
          <TripPlanningLoadingList />
        </DialogContent>
      </Dialog>
    </div>
  );
}
