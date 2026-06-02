import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useAuth } from '@clerk/react';
import { GuestProvider, useGuest } from "@/lib/guest-context";
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AccessibilityProvider } from "@/lib/accessibility-context";
import { MainLayout } from "@/components/layout/main-layout";
import { ProfileSetupModal } from "@/components/profile-setup";
import { usePageTranslation } from "@/hooks/use-page-translation";

import LandingPage from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import ChatList from "@/pages/chat";
import ActiveChat from "@/pages/chat-active";
import GuestChat from "@/pages/guest-chat";
import Quizzes from "@/pages/quizzes";
import Progress from "@/pages/progress";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const queryClient = new QueryClient();

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(250, 84%, 54%)",
    colorForeground: "hsl(222, 47%, 11%)",
    colorMutedForeground: "hsl(215, 16%, 47%)",
    colorDanger: "hsl(0, 84%, 60%)",
    colorBackground: "hsl(0, 0%, 100%)",
    colorInput: "hsl(214, 32%, 91%)",
    colorInputForeground: "hsl(222, 47%, 11%)",
    colorNeutral: "hsl(214, 32%, 91%)",
    fontFamily: '"Inter", "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl border border-border/50",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-2xl font-bold tracking-tight text-foreground",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButtonText: "font-medium",
    formFieldLabel: "font-medium text-foreground",
    footerActionLink: "text-primary hover:text-primary/90 font-medium",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground bg-white",
    identityPreviewEditButton: "text-primary",
    formFieldSuccessText: "text-green-600",
    alertText: "text-destructive",
    logoBox: "flex justify-center mb-4",
    logoImage: "h-12 object-contain",
    socialButtonsBlockButton: "border border-border rounded-xl hover:bg-secondary transition-colors",
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-medium shadow-md shadow-primary/20 transition-transform hover:-translate-y-0.5",
    formFieldInput: "rounded-xl border-border bg-background focus:ring-2 focus:ring-primary/20",
    footerAction: "justify-center",
    dividerLine: "bg-border",
    alert: "bg-destructive/10 border-destructive/20 rounded-xl",
    otpCodeFieldInput: "rounded-xl border-border focus:ring-primary/20",
    formFieldRow: "gap-2",
    main: "gap-6",
  },
};

const localizationHr = {
  signIn: {
    start: {
      title: "Dobrodošli natrag",
      subtitle: "Prijavite se za pristup svom računu",
      actionText: "Nemate račun?",
      actionLink: "Registrirajte se",
    },
    emailLink: {
      title: "Prijavite se putem poveznice",
      subtitle: "Poslali smo poveznicu na vašu e-mail adresu",
    },
  },
  signUp: {
    start: {
      title: "Napravite račun",
      subtitle: "Započnite s učenjem već danas",
      actionText: "Već imate račun?",
      actionLink: "Prijavite se",
    },
  },
  socialButtonsBlockButton: "Nastavi s {{provider|titleize}}",
  dividerText: "ili",
  formFieldLabel__emailAddress: "E-mail adresa",
  formFieldLabel__password: "Lozinka",
  formFieldInputPlaceholder__emailAddress: "ime@primjer.com",
  formButtonPrimary: "Nastavi",
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary/50 px-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-b-[100%] blur-[80px] -z-10" />
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary/50 px-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-b-[100%] blur-[80px] -z-10" />
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const { exitGuestMode } = useGuest();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      // When a user signs in, exit guest mode automatically
      if (userId) exitGuestMode();
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient, exitGuestMode]);

  return null;
}

function HomeRedirect() {
  const { isSignedIn, isLoaded } = useAuth();
  const { isGuest } = useGuest();

  if (!isLoaded) return null;
  if (isSignedIn || isGuest) return <Redirect to="/dashboard" />;
  return <LandingPage />;
}

function TranslationWatcher() {
  usePageTranslation();
  return null;
}

function AppRoute({ component: Component }: { component: React.ComponentType }) {
  const { isSignedIn, isLoaded } = useAuth();
  const { isGuest } = useGuest();

  if (!isLoaded) return null;

  if (isSignedIn || isGuest) {
    return (
      <>
        <TranslationWatcher />
        <MainLayout>
          <Component />
          {isSignedIn && <ProfileSetupModal />}
        </MainLayout>
      </>
    );
  }

  return <Redirect to="/" />;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={localizationHr}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRedirect} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route path="/dashboard"><AppRoute component={Dashboard} /></Route>
          <Route path="/guest-chat"><AppRoute component={GuestChat} /></Route>
          <Route path="/chat"><AppRoute component={ChatList} /></Route>
          <Route path="/chat/:id"><AppRoute component={ActiveChat} /></Route>
          <Route path="/kvizovi"><AppRoute component={Quizzes} /></Route>
          <Route path="/napredak"><AppRoute component={Progress} /></Route>
          <Route path="/profil"><AppRoute component={Profile} /></Route>
          <Route component={NotFound} />
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="pametni-ucitelj-theme">
      <AccessibilityProvider>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <GuestProvider>
            <ClerkProviderWithRoutes />
          </GuestProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}

export default App;
