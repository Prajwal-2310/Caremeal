import DeliveryDiningRoundedIcon from "@mui/icons-material/DeliveryDiningRounded";
import RegisterForm from "../../components/auth/RegisterForm";

function DeliveryRegister() {
  return (
    <RegisterForm
      role="delivery"
      title="Delivery Partner Registration"
      subtitle="Join the CareMeal clinical hospital meal delivery network"
      submitLabel="Register as Delivery Partner"
      loginPath="/delivery-login"
      icon={<DeliveryDiningRoundedIcon sx={{ fontSize: 36 }} />}
    />
  );
}

export default DeliveryRegister;
