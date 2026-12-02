import RestaurantIcon from "@mui/icons-material/Restaurant";
import RegisterForm from "../../components/auth/RegisterForm";

function KitchenRegister() {
  return (
    <RegisterForm
      role="kitchen"
      title="Partner Kitchen Registration"
      subtitle="Register your kitchen account to manage clinical menus and hospital orders"
      submitLabel="Register Partner Kitchen"
      loginPath="/kitchen-login"
      icon={<RestaurantIcon sx={{ fontSize: 34 }} />}
      noticeText="Kitchen onboarding and approval are overseen by the CareMeal Admin team."
    />
  );
}

export default KitchenRegister;
