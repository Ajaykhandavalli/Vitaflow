# Frontend Development Patterns Reference

## React Patterns

### Compound Components
```tsx
// Allows flexible composition of related components
const Card = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-lg border bg-card p-4">{children}</div>
);

Card.Header = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-4 border-b pb-2">{children}</div>
);

Card.Title = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-lg font-semibold">{children}</h3>
);

Card.Content = ({ children }: { children: React.ReactNode }) => (
  <div className="text-sm text-muted-foreground">{children}</div>
);

Card.Footer = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-4 flex justify-end gap-2">{children}</div>
);

// Usage
<Card>
  <Card.Header>
    <Card.Title>Job Application</Card.Title>
  </Card.Header>
  <Card.Content>
    Your application has been submitted.
  </Card.Content>
  <Card.Footer>
    <Button>View Details</Button>
  </Card.Footer>
</Card>
```

### Render Props
```tsx
// Share logic between components
interface MousePosition {
  x: number;
  y: number;
}

function MouseTracker({
  children
}: {
  children: (position: MousePosition) => React.ReactNode
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return <>{children(position)}</>;
}

// Usage
<MouseTracker>
  {({ x, y }) => (
    <div>Mouse position: {x}, {y}</div>
  )}
</MouseTracker>
```

### Higher-Order Components (HOC)
```tsx
// Add functionality to existing components
function withAuth<T extends object>(
  WrappedComponent: React.ComponentType<T>
) {
  return function AuthenticatedComponent(props: T) {
    const { user, isLoading } = useAuth();

    if (isLoading) return <Spinner />;
    if (!user) return <Navigate to="/login" />;

    return <WrappedComponent {...props} />;
  };
}

// Usage
const ProtectedDashboard = withAuth(Dashboard);
```

### Custom Hooks for Logic Reuse
```tsx
// Encapsulate complex logic
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue] as const;
}

// Debounced value hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Media query hook
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}
```

### Controlled vs Uncontrolled Components
```tsx
// Controlled - parent manages state
function ControlledInput({ value, onChange }: ControlledProps) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// Uncontrolled - component manages own state with optional default
function UncontrolledInput({
  defaultValue,
  onChange
}: UncontrolledProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = () => {
    onChange?.(inputRef.current?.value ?? '');
  };

  return (
    <input
      ref={inputRef}
      defaultValue={defaultValue}
      onChange={handleChange}
    />
  );
}

// Hybrid - supports both patterns
interface InputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

function Input({ value, defaultValue, onChange }: InputProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');

  const currentValue = isControlled ? value : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    onChange?.(e.target.value);
  };

  return <input value={currentValue} onChange={handleChange} />;
}
```

---

## Form Patterns

### React Hook Form Integration
```tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// 1. Define schema
const formSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

type FormData = z.infer<typeof formSchema>;

// 2. Create form component
function LoginForm() {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: FormData) => {
    await loginUser(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          {...register('email')}
          aria-invalid={errors.email ? 'true' : 'false'}
        />
        {errors.email && (
          <ErrorMessage>{errors.email.message}</ErrorMessage>
        )}
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          {...register('password')}
          aria-invalid={errors.password ? 'true' : 'false'}
        />
        {errors.password && (
          <ErrorMessage>{errors.password.message}</ErrorMessage>
        )}
      </div>

      <Controller
        name="rememberMe"
        control={control}
        render={({ field }) => (
          <Checkbox
            checked={field.value}
            onCheckedChange={field.onChange}
          >
            Remember me
          </Checkbox>
        )}
      />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  );
}
```

### Multi-Step Form
```tsx
function MultiStepForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});

  const updateFormData = (data: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <div>
      <StepIndicator currentStep={step} totalSteps={3} />

      {step === 1 && (
        <PersonalInfoStep
          data={formData}
          onSubmit={(data) => {
            updateFormData(data);
            nextStep();
          }}
        />
      )}

      {step === 2 && (
        <AddressStep
          data={formData}
          onSubmit={(data) => {
            updateFormData(data);
            nextStep();
          }}
          onBack={prevStep}
        />
      )}

      {step === 3 && (
        <ConfirmationStep
          data={formData}
          onSubmit={handleFinalSubmit}
          onBack={prevStep}
        />
      )}
    </div>
  );
}
```

---

## Data Fetching Patterns

### TanStack Query Patterns
```tsx
// Parallel queries
function Dashboard() {
  const { data: user } = useQuery({ queryKey: ['user'], queryFn: getUser });
  const { data: jobs } = useQuery({ queryKey: ['jobs'], queryFn: getJobs });
  const { data: resumes } = useQuery({ queryKey: ['resumes'], queryFn: getResumes });

  // All queries run in parallel
}

// Dependent queries
function JobDetails({ jobId }: { jobId: string }) {
  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => getJob(jobId),
  });

  const { data: company } = useQuery({
    queryKey: ['company', job?.companyId],
    queryFn: () => getCompany(job!.companyId),
    enabled: !!job?.companyId, // Only runs when job is loaded
  });
}

// Optimistic updates
function useUpdateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateJob,
    onMutate: async (newJob) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['jobs', newJob.id] });

      // Snapshot previous value
      const previousJob = queryClient.getQueryData(['jobs', newJob.id]);

      // Optimistically update
      queryClient.setQueryData(['jobs', newJob.id], newJob);

      return { previousJob };
    },
    onError: (err, newJob, context) => {
      // Rollback on error
      queryClient.setQueryData(['jobs', newJob.id], context?.previousJob);
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

// Infinite scroll
function JobList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['jobs'],
    queryFn: ({ pageParam = 0 }) => fetchJobs({ page: pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  return (
    <div>
      {data?.pages.map((page) =>
        page.jobs.map((job) => <JobCard key={job.id} job={job} />)
      )}

      {hasNextPage && (
        <Button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </Button>
      )}
    </div>
  );
}
```

### SWR Patterns
```tsx
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

// Basic fetch
function Profile() {
  const { data, error, isLoading } = useSWR('/api/user', fetcher);

  if (isLoading) return <Skeleton />;
  if (error) return <Error message={error.message} />;
  return <div>Hello {data.name}</div>;
}

// Mutation
function UpdateProfile() {
  const { trigger, isMutating } = useSWRMutation('/api/user', updateUser);

  return (
    <Button onClick={() => trigger({ name: 'New Name' })} disabled={isMutating}>
      Update
    </Button>
  );
}
```

---

## Error Handling Patterns

### Error Boundary
```tsx
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-4 bg-destructive/10 rounded-lg">
          <h2>Something went wrong</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage with react-error-boundary
import { ErrorBoundary } from 'react-error-boundary';

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre>{error.message}</pre>
      <Button onClick={resetErrorBoundary}>Try again</Button>
    </div>
  );
}

<ErrorBoundary FallbackComponent={ErrorFallback}>
  <App />
</ErrorBoundary>
```

### Async Error Handling
```tsx
// Custom hook for async operations with error handling
function useAsyncWithError<T>() {
  const [state, setState] = useState<{
    data: T | null;
    error: Error | null;
    isLoading: boolean;
  }>({
    data: null,
    error: null,
    isLoading: false,
  });

  const execute = async (promise: Promise<T>) => {
    setState({ data: null, error: null, isLoading: true });
    try {
      const data = await promise;
      setState({ data, error: null, isLoading: false });
      return { data, error: null };
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState({ data: null, error: err, isLoading: false });
      return { data: null, error: err };
    }
  };

  return { ...state, execute };
}
```

---

## Animation Patterns

### Framer Motion
```tsx
import { motion, AnimatePresence } from 'framer-motion';

// Fade in/out
function FadeIn({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

// Slide in
function SlideIn({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 20, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {children}
    </motion.div>
  );
}

// List animations
function AnimatedList({ items }: { items: Item[] }) {
  return (
    <ul>
      <AnimatePresence>
        {items.map((item) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            layout
          >
            {item.name}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

// Staggered children
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

function StaggeredList({ items }: Props) {
  return (
    <motion.ul variants={container} initial="hidden" animate="show">
      {items.map((i) => (
        <motion.li key={i.id} variants={item}>
          {i.name}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### CSS Transitions with Tailwind
```tsx
// Transition utilities
const transitions = {
  default: 'transition-all duration-200 ease-in-out',
  fast: 'transition-all duration-150 ease-out',
  slow: 'transition-all duration-300 ease-in-out',
  bounce: 'transition-transform duration-200 ease-[cubic-bezier(0.68,-0.55,0.265,1.55)]',
};

// Button with hover animation
function AnimatedButton({ children }: { children: ReactNode }) {
  return (
    <button className={cn(
      'transform transition-all duration-200',
      'hover:scale-105 hover:shadow-lg',
      'active:scale-95',
      'focus:ring-2 focus:ring-offset-2'
    )}>
      {children}
    </button>
  );
}

// Skeleton loading animation
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-muted',
        className
      )}
    />
  );
}
```

---

## Responsive Design Patterns

### Container Queries (Modern CSS)
```tsx
// Container query component
function ResponsiveCard() {
  return (
    <div className="@container">
      <div className={cn(
        'flex flex-col gap-4',
        '@md:flex-row @md:items-center', // Switch to row at container 28rem
        '@lg:gap-8'                       // More gap at container 32rem
      )}>
        <Avatar />
        <Content />
      </div>
    </div>
  );
}
```

### Breakpoint-Based Layouts
```tsx
// Responsive grid
function Grid({ children }: { children: ReactNode }) {
  return (
    <div className={cn(
      'grid gap-4',
      'grid-cols-1',          // Mobile: 1 column
      'sm:grid-cols-2',       // 640px: 2 columns
      'lg:grid-cols-3',       // 1024px: 3 columns
      'xl:grid-cols-4'        // 1280px: 4 columns
    )}>
      {children}
    </div>
  );
}

// Responsive spacing
function Section({ children }: { children: ReactNode }) {
  return (
    <section className={cn(
      'px-4 py-8',             // Mobile
      'sm:px-6 sm:py-12',      // Tablet
      'lg:px-8 lg:py-16',      // Desktop
      'xl:px-12 xl:py-20'      // Large desktop
    )}>
      {children}
    </section>
  );
}

// Hide/show based on breakpoint
function Navigation() {
  return (
    <>
      {/* Mobile hamburger */}
      <button className="md:hidden">
        <MenuIcon />
      </button>

      {/* Desktop nav */}
      <nav className="hidden md:flex">
        <NavLinks />
      </nav>
    </>
  );
}
```

### Mobile-First Hook
```tsx
function useBreakpoint() {
  const [breakpoint, setBreakpoint] = useState<
    'mobile' | 'tablet' | 'desktop' | 'large'
  >('mobile');

  useEffect(() => {
    const checkBreakpoint = () => {
      const width = window.innerWidth;
      if (width < 640) setBreakpoint('mobile');
      else if (width < 1024) setBreakpoint('tablet');
      else if (width < 1280) setBreakpoint('desktop');
      else setBreakpoint('large');
    };

    checkBreakpoint();
    window.addEventListener('resize', checkBreakpoint);
    return () => window.removeEventListener('resize', checkBreakpoint);
  }, []);

  return {
    breakpoint,
    isMobile: breakpoint === 'mobile',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop' || breakpoint === 'large',
  };
}
```

---

## Performance Patterns

### Virtualization for Long Lists
```tsx
import { useVirtualizer } from '@tanstack/react-virtual';

function VirtualizedList({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50, // Estimated row height
    overscan: 5, // Render 5 extra items above/below viewport
  });

  return (
    <div ref={parentRef} className="h-[400px] overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <ListItem item={items[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Intersection Observer for Lazy Loading
```tsx
function useLazyLoad(threshold = 0.1) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}

// Usage
function LazyImage({ src, alt }: { src: string; alt: string }) {
  const { ref, isVisible } = useLazyLoad();

  return (
    <div ref={ref}>
      {isVisible ? (
        <img src={src} alt={alt} />
      ) : (
        <Skeleton className="w-full h-48" />
      )}
    </div>
  );
}
```

### Web Workers for Heavy Computation
```tsx
// worker.ts
self.onmessage = (e: MessageEvent<{ items: Item[]; query: string }>) => {
  const { items, query } = e.data;
  const filtered = items.filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );
  self.postMessage(filtered);
};

// Component
function useWorkerFilter(items: Item[], query: string) {
  const [filtered, setFiltered] = useState<Item[]>([]);
  const workerRef = useRef<Worker>();

  useEffect(() => {
    workerRef.current = new Worker(new URL('./worker.ts', import.meta.url));
    workerRef.current.onmessage = (e) => setFiltered(e.data);
    return () => workerRef.current?.terminate();
  }, []);

  useEffect(() => {
    workerRef.current?.postMessage({ items, query });
  }, [items, query]);

  return filtered;
}
```

---

## Testing Cheatsheet

### Component Testing Patterns
```tsx
// Setup with providers
function renderWithProviders(
  ui: React.ReactElement,
  { initialState = {}, ...options } = {}
) {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );

  return render(ui, { wrapper: Wrapper, ...options });
}

// Testing user interactions
it('submits form with valid data', async () => {
  const onSubmit = vi.fn();
  renderWithProviders(<ContactForm onSubmit={onSubmit} />);

  await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
  await userEvent.type(screen.getByLabelText(/message/i), 'Hello');
  await userEvent.click(screen.getByRole('button', { name: /submit/i }));

  expect(onSubmit).toHaveBeenCalledWith({
    email: 'test@example.com',
    message: 'Hello',
  });
});

// Testing async behavior
it('shows loading state while fetching', async () => {
  renderWithProviders(<JobList />);

  expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
  });

  expect(screen.getByRole('list')).toBeInTheDocument();
});

// Testing error states
it('displays error message on fetch failure', async () => {
  server.use(
    rest.get('/api/jobs', (req, res, ctx) => {
      return res(ctx.status(500));
    })
  );

  renderWithProviders(<JobList />);

  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(/error/i);
  });
});
```

### Accessibility Testing
```tsx
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

it('has no accessibility violations', async () => {
  const { container } = render(<Button>Click me</Button>);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```
