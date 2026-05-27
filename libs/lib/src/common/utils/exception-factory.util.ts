import { BadRequestException, ValidationError } from '@nestjs/common';

export const exceptionFactory = (errors: ValidationError[]) => {
  const formatErrors = (errors: ValidationError[]) => {
    return errors.reduce((acc, error) => {
      if (error.children && error.children.length > 0) {
        acc[error.property] = formatErrors(error.children);
      } else {
        const constraints = Object.values(error.constraints || {});
        acc[error.property] = constraints[0];
      }
      return acc;
    }, {});
  };

  const formattedErrors = formatErrors(errors);
  return new BadRequestException({ errors: formattedErrors });
};
