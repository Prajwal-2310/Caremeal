import PersonAddIcon from "@mui/icons-material/PersonAdd";
import RegisterForm from "../../components/auth/RegisterForm";

function Register() {
  return (
    <RegisterForm
      role="user"
      title="Create Account"
      subtitle="Register to manage hospital patient profiles and order clinical meals"
      submitLabel="Create Customer Account"
      loginPath="/user-login"
      icon={<PersonAddIcon sx={{ fontSize: 34 }} />}
    />
  );
}

export default Register;
