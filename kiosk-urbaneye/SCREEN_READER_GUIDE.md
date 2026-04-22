# Screen Reader Implementation Guide - TalkBack Style

## Overview
The kiosk now has a **TalkBack-style screen reader** that works like Android's TalkBack or iOS's VoiceOver. It **only reads the element that currently has focus**, providing a clean and focused audio experience.

### Key Features:
✅ **Focus-Based Announcements** - Only reads what you're currently focused on  
✅ **Element Type Identification** - Announces if it's a button, link, input, heading, etc.  
✅ **Click Feedback** - Announces when buttons/links are activated  
✅ **Form Support** - Announces form labels and input types  
✅ **Page Navigation Alerts** - Announces when you navigate to a new page  
✅ **Smart Deduplication** - Won't repeat the same announcement twice  

## Architecture

### Core Components

#### 1. `useScreenReader` Hook (`src/hooks/useScreenReader.js`)
The main hook that handles TalkBack-style screen reader functionality:

**Methods:**
- **`announce(text, priority)`** - Speaks text with optional priority (normal/high)
  - `priority: 'high'` cancels current speech and announces immediately
  - `priority: 'normal'` queues if speech is ongoing
- **`announceClick(element)`** - Announces button/link click with "activated"
- **`announcePage(pageName)`** - Announces page changes
- **`getElementAnnouncement(element)`** - Extracts readable text from element

**Auto-Trigger Events:**
- Focus on any interactive element (button, link, input, etc.)
- Click on buttons and links
- Form submission
- Page navigation

#### 2. `AccessibilityContext` (`src/context/AccessibilityContext.jsx`)
Global context managing screen reader state:
- `screenReaderEnabled` - Boolean state
- `toggleScreenReader()` - Toggle on/off
- `announce()` - Direct announce method
- `announcePage()` - Page change announcement

#### 3. `RouteAnnouncer` Component (`src/components/RouteAnnouncer.jsx`)
Announces page changes when routes update:
- Listens to route navigation
- Announces page name only (no auto-reading all content)
- User navigates with arrow keys/tab to hear other elements

#### 4. `useAccessible` Hooks (`src/hooks/useAccessible.js`)
Helper hooks for common patterns:
- `useAccessibleClick()` - Wrap button handlers
- `useAccessibleFocus()` - Announce form focus
- `useAccessibleError()` - Announce validation errors

## How It Works (TalkBack Style)

## How It Works (TalkBack Style)

### User Interaction Flow:

1. **Enable Screen Reader**
   - User clicks the speaker icon in accessibility toolbar
   - System announces: "Screen reader enabled. Use arrow keys to navigate. Focus will be announced automatically."

2. **User Navigates with Tab/Arrow Keys**
   - User presses Tab or arrow keys to move between elements
   - Each focused element is announced automatically

3. **Example Announcements:**
   ```
   Tab → Focus on button
   Speaker: "Button: Report Grievance"
   
   Tab → Focus on link
   Speaker: "Link: View Status"
   
   Tab → Focus on text input
   Speaker: "Email Address, text input"
   
   Tab → Focus on select
   Speaker: "Department, Select, Water"
   ```

4. **User Activates Element**
   - User presses Enter/Space on focused element
   - System announces the action
   ```
   Speaker: "Button: Report Grievance, activated"
   ```

5. **Page Navigation**
   - User navigates to new page
   - Page name is announced
   - User can tab through elements as before
   ```
   Speaker: "QR Code Display"
   ```

### Announcement Priority

- **High Priority** (cancels current speech)
  - Page navigation
  - Form submission
  - Critical errors
  
- **Normal Priority** (queued)
  - Element focus
  - Button clicks
  - Form field descriptions

### Smart Deduplication
The screen reader avoids repeating announcements. If you focus on the same element twice quickly, it won't announce twice.

## How to Use in Your Code

### Basic Usage - Element Focus Announcement

When a user focuses on an element, it's announced automatically based on:
- `aria-label` attribute (highest priority)
- Element type (button, link, input, etc.)
- Element text content
- Label text (for form inputs)
- Placeholder text

```html
<!-- This will announce: "Send Report" -->
<button>Send Report</button>

<!-- This will announce: "Email Address, text input" -->
<input type="email" placeholder="Email Address" />

<!-- This will announce: "Help link" -->
<a aria-label="Help link">?</a>
```

### Button Click Feedback

```jsx
<button onClick={() => doSomething()}>
  Click Me
</button>
```

When clicked, announces: "Button: Click Me, activated"

### Form Support

```jsx
<label htmlFor="email">Email Address</label>
<input id="email" type="email" />
```

When focused, announces: "Email Address, text input"

### Using useAccessibleClick Hook

```jsx
import { useAccessibleClick } from '../hooks/useAccessible'

export function MyComponent() {
  const navigate = useNavigate()
  const handleClick = useAccessibleClick(() => {
    navigate('/home')
  })
  
  return <button onClick={handleClick}>Go Home</button>
}
```

### Direct Announcements

```jsx
import { useAccessibilityContext } from '../context/AccessibilityContext'

export function MyComponent() {
  const { announce, screenReaderEnabled } = useAccessibilityContext()
  
  const handleError = () => {
    if (screenReaderEnabled) {
      announce('Email is invalid', 'high')
    }
  }
  
  return <input onChange={handleError} />
}
```

### Conditional Announcements

```jsx
const { announce, screenReaderEnabled } = useAccessibilityContext()

useEffect(() => {
  if (screenReaderEnabled && hasError) {
    announce(`Error: ${error.message}`, 'high')
  }
}, [hasError, screenReaderEnabled, announce])
```

## Features Implemented

### ✅ Focus-Based Announcements
- Announces element when it receives focus (keyboard Tab or click)
- Announces element type: button, link, input field, heading, etc.
- Announces element text/label

### ✅ Element Identification
Intelligently extracts announcement from:
- `aria-label` attributes (highest priority)
- Associated `<label>` elements (for form inputs)
- Element text content
- Placeholder text
- Element type and value

### ✅ Interactive Feedback
- Announces button clicks with "activated"
- Announces link activation
- Announces form submission

### ✅ Page Navigation
- Announces page name on route change
- No automatic page content reading (TalkBack style)
- User navigates with Tab to explore elements

### ✅ Form Accessibility
- Announces input type (text, email, password, etc.)
- Announces associated labels
- Announces select option values
- Ready for error announcements

### ✅ Speech Synthesis
- Queue system for multiple announcements
- Smart deduplication (won't repeat same message)
- Proper error handling
- Respects disabled state

### ✅ Persistence
- Screen reader preference saved to localStorage
- Survives page refreshes

## Advanced Features - How It Works Technically

### Focus Event Tracking
Captures focus events on all interactive elements:
- Buttons
- Links
- Text inputs, textareas, selects
- Any element with role="button" or similar

### Element Announcement Generation
```javascript
getElementAnnouncement(element) {
  // 1. Check for aria-label (highest priority)
  if (ariaLabel) return ariaLabel
  
  // 2. For buttons: return "Button: [text]"
  if (tagName === 'button') return `Button: ${text}`
  
  // 3. For links: return "Link: [text]"
  if (tagName === 'a') return `Link: ${text}`
  
  // 4. For inputs: return "[label], [type] input"
  if (tagName === 'input') {
    label = associated label or placeholder
    type = input type
    return `${label}, ${type} input`
  }
  
  // ... similar for other elements
}
```

### Speech Synthesis Queue
```
User presses Tab → Element 1 gains focus
  ↓
System announces Element 1
  ↓
While Element 1 is speaking, user presses Tab → Element 2 gains focus
  ↓
System queues Element 2 announcement
  ↓
When Element 1 finishes, Element 2 is automatically announced
```

## Best Practices for Developers

### 1. Always Include Descriptive Text
```jsx
// ✅ Good
<button>Send Report</button>

// ❌ Bad
<button>➤</button>
```

### 2. Use Labels for Form Inputs
```jsx
// ✅ Good
<label htmlFor="email">Email</label>
<input id="email" type="email" />

// ❌ Bad
<input type="email" placeholder="Email" />
```

### 3. Use aria-label for Icon-Only Elements
```jsx
// ✅ Good
<button aria-label="Menu">☰</button>

// ❌ Bad
<button>☰</button>
```

### 4. Announce Important State Changes
```jsx
// ✅ Good
if (isError) {
  announce('Email is invalid', 'high')
}

// ❌ Bad
// Don't silently show error, users might miss it
```

### 5. Use Semantic HTML
```jsx
// ✅ Good
<button>Click me</button>
<a href="/help">Help</a>

// Acceptable with role
<div role="button" onClick={handleClick}>Click me</div>
```

## Disabling/Enabling

Users can toggle screen reader in the accessibility toolbar at the top of the page by clicking the speaker icon.

### When Enabled:
- "Screen reader enabled. Use arrow keys to navigate. Focus will be announced automatically." is announced
- All subsequent focus events trigger announcements
- All button/link clicks announce their action
- Page changes announce new page name

### When Disabled:
- All speech synthesis is cancelled
- No announcements occur
- Preference is saved to localStorage

## Keyboard Navigation

When screen reader is enabled, users should navigate using:

- **Tab Key** - Move to next interactive element
- **Shift + Tab** - Move to previous interactive element
- **Arrow Keys** - Navigate within components (menus, sliders, etc.)
- **Enter/Space** - Activate buttons
- **Enter** - Submit forms or follow links

## Browser Support

Works on all modern browsers with Web Speech API support:
- Chrome/Chromium ✅
- Firefox ✅
- Safari ✅
- Edge ✅

## Troubleshooting

### Speech Not Working
- Check browser supports Web Speech API
- Ensure system volume is not muted
- Try toggling screen reader off and on
- Check browser console for errors
- Some browsers have speech synthesis language-specific limitations

### Announcements Not Showing
- Make sure element is focusable (button, link, input, or has tabindex)
- Check that element has descriptive text or aria-label
- Verify screen reader is enabled (check toolbar icon)

### Overlapping Audio
- This shouldn't happen due to speech queue system
- If it occurs, try refreshing the page
- Check for browser-level speech synthesis queue issues

### Page Doesn't Announce on Navigation
- Verify RouteAnnouncer component is mounted in App.jsx
- Check route mapping in RouteAnnouncer
- Try clearing browser cache

## Examples

### Complete Form Component

```jsx
import { useAccessibilityContext } from '../context/AccessibilityContext'

export function ComplaintForm() {
  const { announce, screenReaderEnabled } = useAccessibilityContext()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!email) {
      setError('Email is required')
      if (screenReaderEnabled) {
        announce('Error: Email is required', 'high')
      }
      return
    }
    
    // Submit form...
    announce('Form submitted successfully', 'high')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email Address</label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Submit Report</button>
    </form>
  )
}
```

When user tabs through:
1. Focus on email input → "Email Address, email input"
2. User enters invalid email
3. User clicks submit → "Form submitted", then error is announced → "Error: Email is required"

### Navigation Component

```jsx
export function Navigation() {
  const navigate = useNavigate()

  return (
    <nav>
      <button onClick={() => navigate('/home')}>Home</button>
      <button onClick={() => navigate('/report')}>Report Issue</button>
      <button onClick={() => navigate('/status')}>Check Status</button>
    </nav>
  )
}
```

As user tabs through:
- "Button: Home"
- "Button: Report Issue"
- "Button: Check Status"

When user presses Enter on "Report Issue":
- "Button: Report Issue, activated"
- RouteAnnouncer: "Complaint Form" (on page load)

## Future Enhancements

Potential improvements:
1. ✨ Add voice command support
2. 🌍 Implement language-specific speech synthesis
3. 🔊 Add sound effects for different action types
4. ⌨️ Support for screen reader shortcuts
5. 🎙️ Integration with native screen readers (JAWS, NVDA on Windows; JAWS/NVDA Linux; VoiceOver on Mac)
6. 🎚️ Customizable speech rate and pitch controls in accessibility toolbar
7. 📝 History/transcript of announcements

## Contributing

When adding new features:
1. Use semantic HTML (button, link, heading, etc.)
2. Include aria-label for icon-only elements
3. Associate labels with form inputs
4. Test with Tab key navigation
5. Announce important state changes (errors, success, etc.)
