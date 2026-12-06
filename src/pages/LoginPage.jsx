import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/catalogApi.js";

function LoginPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab === "register" ? "register" : "login",
  );
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setMessage("");
    setSubmitting(true);

    try {
      if (activeTab === "register") {
        if (formData.get("password") !== formData.get("confirmPassword")) {
          throw new Error("Passwords do not match.");
        }

        await registerUser({
          fullName: formData.get("fullName"),
          email: formData.get("email"),
          password: formData.get("password"),
          phone: formData.get("phone"),
        });
        setMessageType("success");
        setMessage("Account created. Please sign in.");
        setActiveTab("login");
      } else {
        await loginUser({
          email: formData.get("email"),
          password: formData.get("password"),
        });
        await getCurrentUser();
        navigate("/pages/home");
      }
    } catch (requestError) {
      if (activeTab === "login") logoutUser();
      setMessageType("error");
      setMessage(requestError.message || "Unable to complete your request.");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    document.title = "DiecastZone - Login";
  }, []);

  return (
    <>
      <style key="0">{"\n      * {\n        box-sizing: border-box;\n      }\n\n      body {\n        font-family: \"Hanken Grotesk\", sans-serif;\n      }\n\n      button,\n      input {\n        font-family: inherit;\n      }\n\n      .auth-panel {\n        transition:\n          opacity 0.2s ease,\n          transform 0.2s ease;\n      }\n\n      .hidden-panel {\n        display: none;\n      }\n\n      .social-button {\n        transition:\n          background-color 0.2s ease,\n          border-color 0.2s ease;\n        display: flex;\n        align-items: center;\n        justify-content: center;\n        gap: 10px;\n      }\n\n      .social-button:hover {\n        background-color: #f5f5f5;\n        border-color: #999;\n      }\n\n      .social-icon {\n        width: 20px;\n        height: 20px;\n        flex-shrink: 0;\n      }\n    "}</style>
      <div className={"min-h-screen bg-surface text-ink-black flex flex-col"}>
        <Header />
        <main className={"flex-1 relative flex items-center justify-center px-4 py-12"}>
      
      <div className={"absolute inset-0 pointer-events-none"} style={{ "background": "radial-gradient(\n              circle at 10% 15%,\n              rgba(167, 0, 10, 0.07),\n              transparent 35%\n            ),\n            radial-gradient(\n              circle at 90% 85%,\n              rgba(0, 0, 0, 0.05),\n              transparent 35%\n            )" }}></div>

      
      
      

      <section className={"relative z-10 w-full max-w-[440px] bg-white border border-border rounded-dz shadow-sm"}>
        
        <div className={"p-6 sm:p-8"}>
          
          <div className={"flex flex-col items-center mb-7"}>
            <div className={"w-20 h-20 flex items-center justify-center mb-4"}>
              <img src={"https://lh3.googleusercontent.com/aida-public/AB6AXuB62tX9FBDdqYywFMobtla7On49rbKAkHy4oXuHoZrjjsa_2Lygh7FSlpVH1946QcSOX3y9HtuDTEFI9I6BPKOBfRZaA1AMjsPuKAkmExHDKi0K4liWOpL-4runV7dkHivrxWeMQnDAU2S-QKesC-1-fpRCN84K4c5xhXNjqaw4nVdBZn4RelKgNHgmpzTvY_uHJR8V3jodw5KwuCJFUUSo6RWvkgQU1gx-86b3zlT_eIBSVJdyyShLWQ"} alt={"DiecastZone"} className={"w-full h-full object-contain"} />
            </div>

            <h1 className={"text-2xl sm:text-3xl font-bold tracking-tight"}>
              DIECAST ZONE
            </h1>

            <p className={"mt-1 text-sm text-secondary"}>
              Engineered for collectors.
            </p>
          </div>

          
          
          

          <div className={"flex border-b border-border mb-7"}>
            <button id={"btn-login"} type={"button"} onClick={() => setActiveTab("login")} className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === "login" ? "border-primary text-primary" : "border-transparent text-secondary hover:text-ink-black"}`}>
              LOGIN
            </button>

            <button id={"btn-register"} type={"button"} onClick={() => setActiveTab("register")} className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === "register" ? "border-primary text-primary" : "border-transparent text-secondary hover:text-ink-black"}`}>
              REGISTER
            </button>
          </div>

          
          
          

          {message && (
            <div
              className={`mb-5 rounded-dz border px-4 py-3 text-sm ${
                messageType === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
              role="status"
            >
              {message}
            </div>
          )}

          
          
          

          <div id={"login-panel"} className={`auth-panel ${activeTab === "login" ? "" : "hidden-panel"}`}>
            <form className={"space-y-5"} onSubmit={handleSubmit}>
              
              <div>
                <label htmlFor={"login-email"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Email Address
                </label>

                <input id={"login-email"} name="email" type={"email"} autoComplete={"email"} placeholder={"collector@diecastzone.com"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              
              <div>
                <label htmlFor={"login-password"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Password
                </label>

                <input id={"login-password"} name="password" type={"password"} autoComplete={"current-password"} placeholder={"••••••••"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              
              <div className={"flex items-center justify-between"}>
                <label className={"flex items-center gap-2 text-sm text-secondary"}>
                  <input id={"remember-me"} type={"checkbox"} className={"w-4 h-4 accent-[#a7000a]"} />
                  Remember me
                </label>
              </div>

              
              <button id={"login-submit"} type={"submit"} disabled={submitting} className={"w-full h-12 bg-primary hover:bg-primary-hover text-white font-mono text-sm font-semibold rounded-dz transition flex items-center justify-center disabled:opacity-60"}>
                {submitting ? "PLEASE WAIT..." : "SIGN IN"}
              </button>
            </form>

            

            <div className={"flex items-center gap-3 my-6"}>
              <div className={"h-px flex-1 bg-border"}></div>

              <span className={"text-[11px] text-gray-400 font-mono uppercase whitespace-nowrap"}>
                Or continue with
              </span>

              <div className={"h-px flex-1 bg-border"}></div>
            </div>

            

            <div className={"grid grid-cols-2 gap-3"}>
              
              <button id={"google-login"} type={"button"} className={"social-button h-12 border border-border bg-white rounded-dz text-sm font-semibold"}>
                <svg className={"social-icon"} viewBox={"0 0 24 24"} aria-hidden={"true"}>
                  <path fill={"#4285F4"} d={"M21.35 12.23c0-.79-.07-1.55-.22-2.27H12v4.3h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.42Z"}></path>
                  <path fill={"#34A853"} d={"M12 21.6c2.63 0 4.84-.87 6.45-2.35l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.3v2.53A9.74 9.74 0 0 0 12 21.6Z"}></path>
                  <path fill={"#FBBC05"} d={"M6.54 13.69a5.85 5.85 0 0 1 0-3.38V7.78H3.3a9.73 9.73 0 0 0 0 8.44l3.24-2.53Z"}></path>
                  <path fill={"#EA4335"} d={"M12 6.28c1.43 0 2.71.49 3.72 1.46l2.79-2.79C16.84 3.34 14.63 2.4 12 2.4a9.74 9.74 0 0 0-8.7 5.38l3.24 2.53C7.31 8 9.46 6.28 12 6.28Z"}></path>
                </svg>

                Google
              </button>

              
              <button id={"apple-login"} type={"button"} className={"social-button h-12 border border-border bg-white rounded-dz text-sm font-semibold"}>
                <svg className={"social-icon"} viewBox={"0 0 24 24"} aria-hidden={"true"}>
                  <path fill={"#000000"} d={"M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.1.8 1.21-.24 2.37-.93 3.66-.84 1.55.12 2.72.74 3.5 1.87-3.2 1.92-2.44 6.12.49 7.3-.59 1.55-1.35 3.06-2.75 3.84ZM12.05 7.25C11.9 4.95 13.77 3.05 15.93 2.85c.3 2.66-2.42 4.65-3.88 4.4Z"}></path>
                </svg>

                Apple
              </button>
            </div>
          </div>

          
          
          

          <div id={"register-panel"} className={`auth-panel ${activeTab === "register" ? "" : "hidden-panel"}`}>
            <form className={"space-y-5"} onSubmit={handleSubmit}>
              <div>
                <label htmlFor={"reg-name"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Full name
                </label>
                <input id={"reg-name"} name="fullName" type={"text"} autoComplete={"name"} placeholder={"Your full name"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              <div>
                <label htmlFor={"reg-email"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Email Address
                </label>

                <input id={"reg-email"} name="email" type={"email"} autoComplete={"email"} placeholder={"newcollector@diecastzone.com"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              
              <div>
                <label htmlFor={"reg-password"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Password
                </label>

                <input id={"reg-password"} name="password" type={"password"} autoComplete={"new-password"} placeholder={"Create a password"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              <div>
                <label htmlFor={"reg-phone"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Phone
                </label>
                <input id={"reg-phone"} name="phone" type={"tel"} autoComplete={"tel"} placeholder={"0xxxxxxxxx"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              <div>
                <label htmlFor={"reg-confirm-password"} className={"block mb-2 text-xs font-semibold font-mono uppercase tracking-wide"}>
                  Confirm Password
                </label>

                <input id={"reg-confirm-password"} name="confirmPassword" type={"password"} autoComplete={"new-password"} placeholder={"Repeat password"} required className={"w-full h-12 px-4 bg-surface border border-ink-black rounded-dz outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"} />
              </div>

              
              <button id={"register-submit"} type={"submit"} disabled={submitting} className={"w-full h-12 bg-ink-black hover:bg-gray-800 text-white font-mono text-sm font-semibold rounded-dz transition flex items-center justify-center disabled:opacity-60"}>
                {submitting ? "PLEASE WAIT..." : "CREATE ACCOUNT"}
              </button>
            </form>

            

            <div className={"flex items-center gap-3 my-6"}>
              <div className={"h-px flex-1 bg-border"}></div>

              <span className={"text-[11px] text-gray-400 font-mono uppercase whitespace-nowrap"}>
                Or register with
              </span>

              <div className={"h-px flex-1 bg-border"}></div>
            </div>

            

            <div className={"grid grid-cols-2 gap-3"}>
              
              <button id={"google-register"} type={"button"} className={"social-button h-12 border border-border bg-white rounded-dz text-sm font-semibold"}>
                <svg className={"social-icon"} viewBox={"0 0 24 24"} aria-hidden={"true"}>
                  <path fill={"#4285F4"} d={"M21.35 12.23c0-.79-.07-1.55-.22-2.27H12v4.3h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.42Z"}></path>
                  <path fill={"#34A853"} d={"M12 21.6c2.63 0 4.84-.87 6.45-2.35l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.3v2.53A9.74 9.74 0 0 0 12 21.6Z"}></path>
                  <path fill={"#FBBC05"} d={"M6.54 13.69a5.85 5.85 0 0 1 0-3.38V7.78H3.3a9.73 9.73 0 0 0 0 8.44l3.24-2.53 3.24 2.53Z"}></path>
                  <path fill={"#EA4335"} d={"M12 6.28c1.43 0 2.71.49 3.72 1.46l2.79-2.79C16.84 3.34 14.63 2.4 12 2.4a9.74 9.74 0 0 0-8.7 5.38l3.24 2.53C7.31 8 9.46 6.28 12 6.28Z"}></path>
                </svg>

                Google
              </button>

              
              <button id={"apple-register"} type={"button"} className={"social-button h-12 border border-border bg-white rounded-dz text-sm font-semibold"}>
                <svg className={"social-icon"} viewBox={"0 0 24 24"} aria-hidden={"true"}>
                  <path fill={"#000000"} d={"M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.1.8 1.21-.24 2.37-.93 3.66-.84 1.55.12 2.72.74 3.5 1.87-3.2 1.92-2.44 6.12.49 7.3-.59 1.55-1.35 3.06-2.75 3.84ZM12.05 7.25C11.9 4.95 13.77 3.05 15.93 2.85c.3 2.66-2.42 4.65-3.88 4.4Z"}></path>
                </svg>

                Apple
              </button>
            </div>

            

            <p className={"mt-6 text-xs text-center leading-5 text-secondary"}>
              By creating an account, you agree to our
              <a href={"#"} className={"text-primary hover:underline"}>
                Terms of Service
              </a>
              and
              <a href={"#"} className={"text-primary hover:underline"}>
                Privacy Policy </a>.
            </p>
          </div>
        </div>
      </section>
    </main><footer className={"bg-ink-black border-t-4 border-primary"}>
      <div className={"max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5"}>
        <div>
          <div className={"font-mono text-xs font-semibold tracking-widest text-primary"}>
            DIECAST ZONE
          </div>

          <p className={"mt-2 text-xs text-gray-400"}>
            © 2026 DIECAST ZONE. ENGINEERED FOR COLLECTORS.
          </p>
        </div>

        <div className={"flex flex-wrap gap-x-6 gap-y-2"}>
          <a href={"#"} className={"text-xs text-gray-400 hover:text-white transition"}>
            About Us
          </a>

          <a href={"#"} className={"text-xs text-gray-400 hover:text-white transition"}>
            Shipping Policy
          </a>

          <a href={"#"} className={"text-xs text-gray-400 hover:text-white transition"}>
            Technical Specs
          </a>

          <a href={"#"} className={"text-xs text-gray-400 hover:text-white transition"}>
            Contact Support
          </a>
        </div>
      </div>
    </footer>
      </div>
    </>
  );
}

export default LoginPage;
