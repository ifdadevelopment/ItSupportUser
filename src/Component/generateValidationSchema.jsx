import * as Yup from 'yup';

const generateValidationSchema = (inputFields) => {
  const schema = {};

  inputFields.forEach(({ name, type, required, minLength, maxLength, label, placeholder }) => {
    let validator;

    // Basic type setup
    if (type === 'checkbox') {
      validator = Yup.boolean().oneOf([true], `You must be ${label || name}`);
    } else if (type === 'email') {
      validator = Yup.string().email('Invalid email');
    } else if (type === 'url') {
      validator = Yup.string().url('Please enter a valid URL');
    } else if (type === 'number') {
      validator = Yup.number();
      if (minLength && maxLength) {
        validator = validator.test('len', 'Invalid Number', val =>
          val && val.toString().length >= minLength && val.toString().length <= maxLength
        );
      }
    } else {
      validator = Yup.string();
    }

    // Custom named fields
    if (name === 'confirmPassword') {
      validator = Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required(`${placeholder || 'Confirm Password'} is required`);
    }

    // Apply required if specified
    if (required) {
      validator = validator.required('This field is required');
    }

    schema[name] = validator;
  });

  return Yup.object().shape(schema);
};

export default generateValidationSchema;
