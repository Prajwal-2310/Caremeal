import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from "@mui/material";
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from "lucide-react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import { useToast } from "../hooks/useToast";
import { validateEmail } from "../utils/validation";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { showSuccess } = useToast();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError("Please fill out all fields before sending your inquiry.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitted(true);
    showSuccess("Thank you! Your inquiry has been noted by our support desk.");
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <Navbar />

      <section className="bg-gradient-to-br from-blue-50 via-white to-sky-50 px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-blue-700">
            <MessageSquare size={15} />
            Support & Partnerships
          </span>
          <h1 className="mt-5 text-4xl font-extrabold text-slate-900 md:text-5xl">
            Contact <span className="text-blue-600">CareMeal</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Questions about patient meal orders, hospital onboarding, or kitchen
            partnerships? Reach out to our clinical support team.
          </p>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-5">
          {/* Contact Details */}
          <div className="space-y-5 md:col-span-2">
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Reach Us Directly
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Our support coordinators assist hospitals, patients, and
                  partner kitchens daily.
                </Typography>

                <Box display="flex" flexDirection="column" gap={2.5}>
                  <Box display="flex" alignItems="flex-start" gap={2}>
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <Mail size={20} />
                    </div>
                    <div>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Email Support
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        support@caremeal.health
                      </Typography>
                    </div>
                  </Box>

                  <Box display="flex" alignItems="flex-start" gap={2}>
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <Phone size={20} />
                    </div>
                    <div>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Helpline
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        +91 1800-227-3632
                      </Typography>
                    </div>
                  </Box>

                  <Box display="flex" alignItems="flex-start" gap={2}>
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <Clock size={20} />
                    </div>
                    <div>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Support Hours
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        Daily, 7:00 AM – 10:00 PM IST
                      </Typography>
                    </div>
                  </Box>

                  <Box display="flex" alignItems="flex-start" gap={2}>
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        Operations Office
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        CareMeal Healthcare Tech Park, Pune
                      </Typography>
                    </div>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </div>

          {/* Inquiry Form */}
          <div className="md:col-span-3">
            <Card>
              <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  Send a Message
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Fill out the form below and our team will respond promptly.
                </Typography>

                {error && (
                  <Alert severity="error" sx={{ mb: 2.5 }}>
                    {error}
                  </Alert>
                )}

                {submitted && (
                  <Alert severity="success" sx={{ mb: 2.5 }}>
                    Your message has been recorded. For urgent patient order
                    changes, please also call our helpline.
                  </Alert>
                )}

                <Box
                  component="form"
                  onSubmit={handleSubmit}
                  noValidate
                  display="flex"
                  flexDirection="column"
                  gap={2.2}
                >
                  <Box
                    display="grid"
                    gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }}
                    gap={2}
                  >
                    <TextField
                      label="Your Name"
                      required
                      fullWidth
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <TextField
                      label="Email Address"
                      type="email"
                      required
                      fullWidth
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Box>

                  <TextField
                    label="Subject"
                    required
                    fullWidth
                    placeholder="e.g. Hospital Partnership / Order Assistance"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />

                  <TextField
                    label="Message"
                    required
                    fullWidth
                    multiline
                    rows={4}
                    placeholder="Tell us how we can help..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<Send size={17} />}
                    sx={{ alignSelf: "flex-start", px: 4, py: 1.3 }}
                  >
                    Send Inquiry
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Contact;
