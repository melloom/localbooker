"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import CategorySelector from "@/components/CategorySelector";
import { supabase } from "@/lib/supabase";
import { contentValidation } from "@/lib/services/contentValidation";

type Service = { name: string; price: string; durationMinutes: string };
type Addon = { name: string; price: string };
type Product = { name: string; price: string };
type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export default function RegisterPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [businessNameError, setBusinessNameError] = useState("");
  const [isValidatingBusinessName, setIsValidatingBusinessName] = useState(false);
  const [descriptionError, setDescriptionError] = useState("");
  const [isValidatingDescription, setIsValidatingDescription] = useState(false);
  // Visual category selector uses ids (beauty, spa, tattoo, photography, tutoring, consulting, repair, pet)
  const [categoryId, setCategoryId] = useState<string>("beauty");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("America/New_York");
  const [logoUrl, setLogoUrl] = useState("");
  const [staffCount, setStaffCount] = useState("1-5");
  const [contactMethod, setContactMethod] = useState("email");

  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");

  const [services, setServices] = useState<Service[]>([
    { name: "Consultation", price: "0", durationMinutes: "30" },
  ]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const dayLabels: Record<DayKey, string> = {
    sun: "Sun",
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
    sat: "Sat",
  };

  const [hours, setHours] = useState<Record<DayKey, { open: string; close: string } | null>>({
    mon: { open: "09:00", close: "17:00" },
    tue: { open: "09:00", close: "17:00" },
    wed: { open: "09:00", close: "17:00" },
    thu: { open: "09:00", close: "17:00" },
    fri: { open: "09:00", close: "17:00" },
    sat: null,
    sun: null,
  });

  // Validate business name
  const validateBusinessName = async (name: string) => {
    if (!name.trim()) {
      setBusinessNameError("");
      return true;
    }

    setIsValidatingBusinessName(true);
    setBusinessNameError("");

    try {
      const result = await contentValidation.validateBusinessName(name);
      
      if (!result.isValid) {
        const errorMessage = result.filterResult.reasons.join(", ");
        setBusinessNameError(`Business name contains inappropriate content: ${errorMessage}`);
        return false;
      }

      if (result.requiresModeration) {
        setBusinessNameError("Business name is under review. You can continue, but it may be moderated.");
        return true; // Allow but warn
      }

      return true;
    } catch (error) {
      console.error("Error validating business name:", error);
      setBusinessNameError("Error validating business name. Please try again.");
      return false;
    } finally {
      setIsValidatingBusinessName(false);
    }
  };

  // Validate business description
  const validateDescription = async (desc: string) => {
    if (!desc.trim()) {
      setDescriptionError("");
      return true;
    }

    setIsValidatingDescription(true);
    setDescriptionError("");

    try {
      const result = await contentValidation.validateBusinessName(desc); // Use same validation for descriptions
      
      if (!result.isValid) {
        const errorMessage = result.filterResult.reasons.join(", ");
        setDescriptionError(`Description contains inappropriate content: ${errorMessage}`);
        return false;
      }

      if (result.requiresModeration) {
        setDescriptionError("Description is under review. You can continue, but it may be moderated.");
        return true; // Allow but warn
      }

      return true;
    } catch (error) {
      console.error("Error validating description:", error);
      setDescriptionError("Error validating description. Please try again.");
      return false;
    } finally {
      setIsValidatingDescription(false);
    }
  };

  const timezones = useMemo(
    () => [
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
      "Europe/London",
      "Europe/Paris",
      "Asia/Tokyo",
      "Australia/Sydney",
    ],
    []
  );

  // Subcategories per category
  const subcategoryOptions: Record<string, string[]> = {
    beauty: [
      "Haircut", "Hair Color", "Blowout", "Barber", "Nails", "Makeup", "Lashes & Brows", "Skincare / Facials"
    ],
    spa: [
      "Swedish Massage", "Deep Tissue", "Hot Stone", "Aromatherapy", "Sauna", "Steam Room"
    ],
    tattoo: [
      "Black & Grey", "Color", "Traditional", "Fine Line", "Piercing"
    ],
    photography: [
      "Portrait", "Event", "Wedding", "Product", "Real Estate"
    ],
    tutoring: [
      "Math", "Science", "Language", "Test Prep", "Music"
    ],
    consulting: [
      "Business", "Legal", "Marketing", "Finance", "IT"
    ],
    repair: [
      "Phone", "Laptop", "Appliance", "Home", "Auto"
    ],
    pet: [
      "Grooming", "Walking", "Training", "Boarding"
    ],
  };
  const [subcategories, setSubcategories] = useState<string[]>([]);

  function toggleSubcategory(sub: string) {
    setSubcategories((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  }

  function updateService(index: number, patch: Partial<Service>) {
    setServices((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }
  function addService() {
    setServices((prev) => [...prev, { name: "", price: "", durationMinutes: "60" }]);
  }
  function removeService(index: number) {
    setServices((prev) => prev.filter((_, i) => i !== index));
  }

  function addAddon() {
    setAddons((prev) => [...prev, { name: "", price: "" }]);
  }
  function updateAddon(index: number, patch: Partial<Addon>) {
    setAddons((prev) => prev.map((a, i) => (i === index ? { ...a, ...patch } : a)));
  }
  function removeAddon(index: number) {
    setAddons((prev) => prev.filter((_, i) => i !== index));
  }

  function addProduct() {
    setProducts((prev) => [...prev, { name: "", price: "" }]);
  }
  function updateProduct(index: number, patch: Partial<Product>) {
    setProducts((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  }
  function removeProduct(index: number) {
    setProducts((prev) => prev.filter((_, i) => i !== index));
  }

  function toggleClosed(day: DayKey) {
    setHours((prev) => ({ ...prev, [day]: prev[day] ? null : { open: "09:00", close: "17:00" } }));
  }
  function setDayValue(day: DayKey, key: "open" | "close", value: string) {
    setHours((prev) => ({ ...prev, [day]: { ...(prev[day] ?? { open: "09:00", close: "17:00" }), [key]: value } }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Debug logging
    console.log('Form validation debug:', {
      email: email,
      password: password,
      confirmPassword: confirmPassword,
      passwordLength: password.length,
      confirmPasswordLength: confirmPassword.length,
      passwordsMatch: password !== confirmPassword,
      businessName: businessName,
      city: city,
      country: country
    });
    
    if (!email) {
      alert("Please enter your email address.");
      return;
    }
    
    // Debug: Log the exact email value
    console.log('Email validation debug:', {
      email: email,
      emailLength: email.length,
      emailTrimmed: email.trim(),
      emailLower: email.toLowerCase(),
      hasSpaces: email.includes(' '),
      hasSpecialChars: /[^\w@.-]/.test(email)
    });
    
    // TEMPORARY: Skip email validation to test Supabase
    console.log('Skipping email validation for testing...');
    
    // Validate email format with a more permissive regex
    // const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // if (!emailRegex.test(email.trim())) {
    //   alert(`Please enter a valid email address. You entered: "${email}"`);
    //   return;
    // }
    
    if (!password) {
      alert("Please enter a password.");
      return;
    }
    
    if (password.length < 8) {
      alert("Password must be at least 8 characters long.");
      return;
    }
    
    if (!confirmPassword) {
      alert("Please confirm your password.");
      return;
    }
    
    if (password !== confirmPassword) {
      alert("Passwords do not match. Please check and try again.");
      return;
    }
    
    if (!businessName) {
      alert("Please enter your business name.");
      return;
    }

    // Validate business name before proceeding
    const isBusinessNameValid = await validateBusinessName(businessName);
    if (!isBusinessNameValid) {
      alert("Please fix the business name issues before proceeding.");
      return;
    }

    // Validate business description before proceeding
    const isDescriptionValid = await validateDescription(description);
    if (!isDescriptionValid) {
      alert("Please fix the description issues before proceeding.");
      return;
    }
    
    if (!city) {
      alert("Please enter your city.");
      return;
    }
    
    if (!country) {
      alert("Please select your country.");
      return;
    }

    // Save business data to database
    saveBusinessToDatabase();
  }

  const saveBusinessToDatabase = async () => {
    try {
      console.log('Starting registration for email:', email);
      
      // First try to sign in if user already exists
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password
      });

      if (signInData.user) {
        console.log('User already exists, signed in:', signInData.user.id);
        // Check if business already exists for this user
        await checkAndCreateBusiness(signInData.user.id);
        return;
      }

      // If sign in failed, create new user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
        options: {
          data: {
            name: businessName,
            business_name: businessName
          }
        }
      });

      console.log('Auth response:', { authData, authError });

      if (authError) {
        console.error('Auth error details:', authError);
        
        // Handle specific error cases
        if (authError.message.includes('Email address') && authError.message.includes('is invalid')) {
          alert('Please check your email address format. Make sure it\'s a valid email like "yourname@domain.com"');
        } else if (authError.message.includes('already registered')) {
          alert('This email is already registered. Please try logging in instead.');
          // Try to sign in with existing account
          const { data: existingUser, error: existingError } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password: password
          });
          if (existingUser.user) {
            await checkAndCreateBusiness(existingUser.user.id);
          }
        } else {
          alert(`Registration failed: ${authError.message}`);
        }
        return;
      }

      if (authData.user) {
        console.log('User created successfully:', authData.user.id);
        await checkAndCreateBusiness(authData.user.id);
      }

    } catch (error: any) {
      console.error('Registration error:', error);
      alert(`Registration failed: ${error.message}`);
    }
  };

  const checkAndCreateBusiness = async (userId: string) => {
    try {
      // Check if business already exists for this user
      const { data: existingBusiness, error: businessCheckError } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', userId)
        .single();

      if (existingBusiness) {
        console.log('Business already exists:', existingBusiness);
        alert('Business already exists! Redirecting to dashboard...');
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1000);
        return;
      }

      // Create new business
      const businessData = {
        owner_id: userId,
        name: businessName,
        slug: businessName.toLowerCase().replace(/\s+/g, '-'),
        email: email.trim().toLowerCase(),
        phone: phone,
        services: services,
        available_hours: hours,
        timezone: timezone,
        logo_url: logoUrl,
        description: description,
        website: website,
        address: address1,
        city: city,
        state: state,
        postal_code: postalCode,
        country: country
      };

      console.log('Saving business data:', businessData);

      const { data: business, error: businessError } = await supabase
        .from('businesses')
        .insert([businessData])
        .select()
        .single();

      if (businessError) {
        console.error('Business save error:', businessError);
        alert(`Business setup failed: ${businessError.message}`);
        return;
      }

      console.log('Business saved successfully:', business);

      // Save services to database
      if (services.length > 0 && business) {
        const servicesData = services.map(service => ({
          business_id: business.id,
          name: service.name,
          price: parseFloat(service.price) || 0,
          duration_minutes: parseInt(service.durationMinutes) || 60,
          is_active: true
        }));

        const { error: servicesError } = await supabase
          .from('services')
          .insert(servicesData);

        if (servicesError) {
          console.error('Services save error:', servicesError);
        } else {
          console.log('Services saved successfully');
        }
      }

      console.log("Registration successful! Business saved to database:", business);
      alert("Registration successful! Redirecting to dashboard...");
      
      // Redirect to dashboard after successful registration
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);

    } catch (error: any) {
      console.error('Business creation error:', error);
      alert(`Business creation failed: ${error.message}`);
    }
  };

  // Autosave & restore (updated with new fields)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("flowbook_register_draft");
      if (saved) {
        const d = JSON.parse(saved);
        setStep(d.step ?? 1);
        setEmail(d.email ?? "");
        setPassword(d.password ?? "");
        setConfirmPassword(d.confirmPassword ?? "");
        setBusinessName(d.businessName ?? "");
        setLegalName(d.legalName ?? "");
        setCategoryId(d.categoryId ?? "beauty");
        setSubcategories(d.subcategories ?? []);
        setDescription(d.description ?? "");
        setWebsite(d.website ?? "");
        setPhone(d.phone ?? "");
        setTimezone(d.timezone ?? "America/New_York");
        setLogoUrl(d.logoUrl ?? "");
        setStaffCount(d.staffCount ?? "1-5");
        setContactMethod(d.contactMethod ?? "email");
        setAddress1(d.address1 ?? "");
        setAddress2(d.address2 ?? "");
        setCity(d.city ?? "");
        setState(d.state ?? "");
        setPostalCode(d.postalCode ?? "");
        setCountry(d.country ?? "United States");
        setServices(d.services ?? services);
        setAddons(d.addons ?? []);
        setProducts(d.products ?? []);
        setHours(d.hours ?? hours);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const draft = {
      step,
      email,
      password,
      confirmPassword,
      businessName,
      legalName,
      categoryId,
      subcategories,
      description,
      website,
      phone,
      timezone,
      logoUrl,
      staffCount,
      contactMethod,
      address1,
      address2,
      city,
      state,
      postalCode,
      country,
      services,
      addons,
      products,
      hours,
    };
    try { localStorage.setItem("flowbook_register_draft", JSON.stringify(draft)); } catch {}
  }, [
    step,
    email,
    password,
    confirmPassword,
    businessName,
    legalName,
    categoryId,
    subcategories,
    description,
    website,
    phone,
    timezone,
    logoUrl,
    staffCount,
    contactMethod,
    address1,
    address2,
    city,
    state,
    postalCode,
    country,
    services,
    addons,
    products,
    hours,
  ]);

  function copyMondayToAll() {
    const monday = hours.mon;
    if (!monday) return;
    setHours((prev) => ({
      mon: monday,
      tue: { ...monday },
      wed: { ...monday },
      thu: { ...monday },
      fri: { ...monday },
      sat: { ...monday },
      sun: { ...monday },
    } as typeof prev));
  }

  function validateStepOne(): boolean {
    if (!email) {
      alert("Enter your email.");
      return false;
    }
    if (!password) {
      alert("Enter a password.");
      return false;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return false;
    }
    return true;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <section className="mx-auto max-w-4xl px-4 py-16">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
          <span>←</span>
          <span>Back to home</span>
        </Link>
        <h1 className="text-3xl font-bold mb-2">Register your business</h1>
        <p className="text-white/70 mb-6">Create your FlowBook account and set up your booking profile.</p>

        {/* Stepper */}
        <div className="mb-6">
          <div className="flex items-center gap-3 text-sm">
            <div className={`flex items-center gap-2 rounded-full border px-3 py-1 ${step >= 1 ? "border-white/40 bg-white/10" : "border-white/10 bg-white/5"}`}>
              <span className={`size-6 grid place-items-center rounded-full text-xs ${step >= 1 ? "bg-white text-black" : "bg-white/10"}`}>1</span>
              <span>Account</span>
            </div>
            <div className="flex-1 h-px bg-white/10" />
            <div className={`flex items-center gap-2 rounded-full border px-3 py-1 ${step >= 2 ? "border-white/40 bg-white/10" : "border-white/10 bg-white/5"}`}>
              <span className={`size-6 grid place-items-center rounded-full text-xs ${step >= 2 ? "bg-white text-black" : "bg-white/10"}`}>2</span>
              <span>Business setup</span>
            </div>
          </div>
          <div className="mt-3 h-1 w-full rounded bg-white/10">
            <div className={`h-1 rounded bg-white transition-all`} style={{ width: step === 1 ? "50%" : "100%" }} />
          </div>
        </div>

        <form className="space-y-6" onSubmit={onSubmit}>
          {step === 1 && (
            <div className="space-y-6">
              {/* Account */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold mb-3">Account</h2>
                <div className="grid md:grid-cols-3 gap-3">
                  <div>
                                         <input 
                       required 
                       type="email" 
                       placeholder="Email *" 
                       value={email} 
                       onChange={(e) => setEmail(e.target.value)} 
                       className={`rounded-md border px-3 py-2 w-full text-white placeholder:text-white/60 ${email ? 'border-white/15 bg-white/5' : 'border-red-400/50 bg-red-500/5'}`}
                     />
                     {!email && <p className="text-xs text-red-400 mt-1">Email is required</p>}
                   </div>
                   <div>
                     <input 
                       required 
                       type="password" 
                       placeholder="Password *" 
                       value={password} 
                       onChange={(e) => setPassword(e.target.value)} 
                       className={`rounded-md border px-3 py-2 w-full text-white placeholder:text-white/60 ${password ? 'border-white/15 bg-white/5' : 'border-red-400/50 bg-red-500/5'}`}
                     />
                     {!password && <p className="text-xs text-red-400 mt-1">Password is required</p>}
                     {password && password.length < 8 && <p className="text-xs text-yellow-400 mt-1">Password must be at least 8 characters</p>}
                   </div>
                   <div>
                     <input 
                       required 
                       type="password" 
                       placeholder="Confirm password *" 
                       value={confirmPassword} 
                       onChange={(e) => setConfirmPassword(e.target.value)} 
                       className={`rounded-md border px-3 py-2 w-full text-white placeholder:text-white/60 ${confirmPassword ? (password === confirmPassword ? 'border-green-400/50 bg-green-500/5' : 'border-red-400/50 bg-red-500/5') : 'border-white/15 bg-white/5'}`}
                     />
                     {!confirmPassword && <p className="text-xs text-red-400 mt-1">Please confirm password</p>}
                     {confirmPassword && password !== confirmPassword && <p className="text-xs text-red-400 mt-1">Passwords do not match</p>}
                     {confirmPassword && password === confirmPassword && password.length >= 8 && <p className="text-xs text-green-400 mt-1">✓ Passwords match</p>}
                   </div>
                </div>
                <p className="text-xs text-white/60 mt-2">Password must be at least 8 characters.</p>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (validateStepOne()) setStep(2);
                  }}
                  className="inline-flex items-center rounded-md bg-white text-black px-4 py-2 hover:bg-white/90"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              {/* Business details */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold mb-4">Business details</h2>
                {/* Visual category selector */}
                <div className="mb-4">
                  <label className="block text-sm text-white/80 mb-2">Business category</label>
                  <CategorySelector selectedCategory={categoryId} onCategoryChange={(cat) => {
                    setCategoryId(cat);
                    setSubcategories([]);
                  }} />
                </div>

                {/* Subcategories (dynamic) */}
                {subcategoryOptions[categoryId]?.length > 0 && (
                  <div className="mb-4">
                    <label className="block text-sm text-white/80 mb-2">Subcategories</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {subcategoryOptions[categoryId].map((sub) => (
                        <label key={sub} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm cursor-pointer ${subcategories.includes(sub) ? "border-purple-500/40 bg-purple-500/10" : "border-white/15 bg-white/5"}`}>
                          <input type="checkbox" checked={subcategories.includes(sub)} onChange={() => toggleSubcategory(sub)} />
                          <span>{sub}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-3">
                                     <div>
                     <input 
                       required 
                       placeholder="Business name *" 
                       value={businessName} 
                       onChange={async (e) => {
                         setBusinessName(e.target.value);
                         if (e.target.value.trim()) {
                           await validateBusinessName(e.target.value);
                         } else {
                           setBusinessNameError("");
                         }
                       }}
                       onBlur={() => validateBusinessName(businessName)}
                       className={`rounded-md border px-3 py-2 w-full text-white placeholder:text-white/60 ${
                         businessNameError ? 'border-red-400/50 bg-red-500/5' : 
                         businessName ? 'border-white/15 bg-white/5' : 'border-red-400/50 bg-red-500/5'
                       }`}
                       disabled={isValidatingBusinessName}
                     />
                     {isValidatingBusinessName && <p className="text-xs text-blue-400 mt-1">Validating business name...</p>}
                     {businessNameError && <p className="text-xs text-red-400 mt-1">{businessNameError}</p>}
                     {!businessName && !businessNameError && <p className="text-xs text-red-400 mt-1">Business name is required</p>}
                   </div>
                                      <input placeholder="Legal name (optional)" value={legalName} onChange={(e) => setLegalName(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                    <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white">
                      {timezones.map((tz) => (<option key={tz} value={tz}>{tz}</option>))}
                    </select>
                    <input placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                    <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                    <input placeholder="Logo URL (optional)" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                                      <div className="grid grid-cols-2 gap-3">
                      <select value={staffCount} onChange={(e) => setStaffCount(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white">
                        {["1-5", "6-10", "11-20", "21-50", "50+"]
                          .map((n) => (<option key={n} value={n}>{n} staff</option>))}
                      </select>
                      <select value={contactMethod} onChange={(e) => setContactMethod(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white">
                        <option value="email">Prefer email</option>
                        <option value="phone">Prefer phone</option>
                        <option value="either">Either</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <textarea 
                        placeholder="Short description / About" 
                        value={description} 
                        onChange={async (e) => {
                          setDescription(e.target.value);
                          if (e.target.value.trim()) {
                            await validateDescription(e.target.value);
                          } else {
                            setDescriptionError("");
                          }
                        }}
                        onBlur={() => validateDescription(description)}
                        className={`w-full min-h-[90px] rounded-md border px-3 py-2 text-white placeholder:text-white/60 ${
                          descriptionError ? 'border-red-400/50 bg-red-500/5' : 
                          description ? 'border-white/15 bg-white/5' : 'border-white/15 bg-white/5'
                        }`}
                        disabled={isValidatingDescription}
                      />
                      {isValidatingDescription && <p className="text-xs text-blue-400 mt-1">Validating description...</p>}
                      {descriptionError && <p className="text-xs text-red-400 mt-1">{descriptionError}</p>}
                    </div>
                </div>
              </div>

              {/* Location */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold mb-4">Location</h2>
                                <div className="grid md:grid-cols-2 gap-3">
                  <input placeholder="Address line 1" value={address1} onChange={(e) => setAddress1(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                  <input placeholder="Address line 2 (optional)" value={address2} onChange={(e) => setAddress2(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                  <div>
                    <input 
                      required 
                      placeholder="City *" 
                      value={city} 
                      onChange={(e) => setCity(e.target.value)} 
                      className={`rounded-md border px-3 py-2 w-full text-white placeholder:text-white/60 ${city ? 'border-white/15 bg-white/5' : 'border-red-400/50 bg-red-500/5'}`}
                    />
                    {!city && <p className="text-xs text-red-400 mt-1">City is required</p>}
                  </div>
                  <input placeholder="State/Province" value={state} onChange={(e) => setState(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                  <input placeholder="Postal code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white placeholder:text-white/60" />
                  <select value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-white">
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Australia">Australia</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Offerings: Services, Add-ons, Products */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold">Services (bookable)</h2>
                  <button type="button" onClick={addService} className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10">Add service</button>
                </div>
                <div className="space-y-2">
                  {services.map((svc, i) => (
                    <div key={`svc-${i}`} className="grid grid-cols-[1fr_110px_110px_40px] gap-2">
                      <input placeholder="Service name" value={svc.name} onChange={(e) => updateService(i, { name: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <input placeholder="Price" value={svc.price} onChange={(e) => updateService(i, { price: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <input placeholder="Duration (min)" value={svc.durationMinutes} onChange={(e) => updateService(i, { durationMinutes: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <button type="button" onClick={() => removeService(i)} className="rounded-md border border-white/20 px-2 py-2 text-sm hover:bg-white/10">×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold">Add-ons (optional)</h2>
                  <button type="button" onClick={addAddon} className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10">Add add-on</button>
                </div>
                <div className="space-y-2">
                  {addons.map((a, i) => (
                    <div key={`addon-${i}`} className="grid grid-cols-[1fr_120px_40px] gap-2">
                      <input placeholder="Add-on name" value={a.name} onChange={(e) => updateAddon(i, { name: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <input placeholder="Price" value={a.price} onChange={(e) => updateAddon(i, { price: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <button type="button" onClick={() => removeAddon(i)} className="rounded-md border border-white/20 px-2 py-2 text-sm hover:bg-white/10">×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold">Products (sell with bookings)</h2>
                  <button type="button" onClick={addProduct} className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10">Add product</button>
                </div>
                <div className="space-y-2">
                  {products.map((p, i) => (
                    <div key={`product-${i}`} className="grid grid-cols-[1fr_120px_40px] gap-2">
                      <input placeholder="Product name" value={p.name} onChange={(e) => updateProduct(i, { name: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <input placeholder="Price" value={p.price} onChange={(e) => updateProduct(i, { price: e.target.value })} className="rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm" />
                      <button type="button" onClick={() => removeProduct(i)} className="rounded-md border border-white/20 px-2 py-2 text-sm hover:bg-white/10">×</button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hours */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold">Available hours</h2>
                  <button type="button" onClick={copyMondayToAll} className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10">Copy Mon → all</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(Object.keys(dayLabels) as DayKey[]).map((day) => (
                    <div key={day} className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 p-2">
                      <label className="w-10 text-sm">{dayLabels[day]}</label>
                      <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={hours[day] === null} onChange={() => toggleClosed(day)} />
                        <span className="opacity-80">Closed</span>
                      </label>
                      <input type="time" disabled={hours[day] === null} value={hours[day]?.open ?? ""} onChange={(e) => setDayValue(day, "open", e.target.value)} className="flex-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm" />
                      <span className="text-xs opacity-70">to</span>
                      <input type="time" disabled={hours[day] === null} value={hours[day]?.close ?? ""} onChange={(e) => setDayValue(day, "close", e.target.value)} className="flex-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Booking preferences */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold mb-3">Booking preferences</h2>
                <div className="grid md:grid-cols-2 gap-3">
                  <select className="rounded-md border border-white/15 bg-white/5 px-3 py-2">
                    <option>Require email confirmation</option>
                    <option>Auto-confirm bookings</option>
                  </select>
                  <select className="rounded-md border border-white/15 bg-white/5 px-3 py-2">
                    <option>Allow cancellations up to 24h</option>
                    <option>Allow cancellations anytime</option>
                    <option>No cancellations</option>
                  </select>
                  <select className="rounded-md border border-white/15 bg-white/5 px-3 py-2">
                    <option>Buffer time: 0 min</option>
                    <option>Buffer time: 10 min</option>
                    <option>Buffer time: 15 min</option>
                    <option>Buffer time: 30 min</option>
                  </select>
                  <select className="rounded-md border border-white/15 bg-white/5 px-3 py-2">
                    <option>Time increments: 15 min</option>
                    <option>Time increments: 30 min</option>
                    <option>Time increments: 60 min</option>
                  </select>
                </div>
              </div>

              {/* Consent + Submit + Nav */}
              <div className="flex items-center justify-between">
                <label className="text-sm text-white/80">
                  <input required type="checkbox" className="mr-2 align-middle" /> I agree to the{" "}
                  <Link href="/terms" className="underline hover:text-white">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="underline hover:text-white">
                    Privacy Policy
                  </Link>
                </label>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setStep(1)} className="rounded-md border border-white/20 px-4 py-2 hover:bg-white/10">Back</button>
                  <button type="submit" className="rounded-md bg-white text-black px-4 py-2 hover:bg-white/90">Create business account</button>
                </div>
              </div>
            </div>
          )}
        </form>

        <p className="mt-4 text-sm text-white/70">Already have an account? <Link className="underline" href="/auth/login">Log in</Link></p>
      </section>
    </main>
  );
}

