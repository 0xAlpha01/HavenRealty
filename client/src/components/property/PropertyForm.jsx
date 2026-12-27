import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import TagInput from '../ui/TagInput';
import Button from '../ui/Button';
import ImageUploader from './ImageUploader';
import { isUnitedStates, UNITED_STATES, US_STATES } from '../../utils/propertyLocation';

const PROPERTY_TYPES = [
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'duplex', label: 'Duplex' },
  { value: 'villa', label: 'Villa' },
  { value: 'office', label: 'Office' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'land', label: 'Land' },
  { value: 'shop', label: 'Shop' },
];

const LISTING_TYPES = [
  { value: 'sale', label: 'For Sale' },
  { value: 'rent', label: 'For Rent' },
];

const AMENITY_SUGGESTIONS = [
  '24/7 Security',
  'Swimming Pool',
  'Gym',
  'Backup Power',
  'Parking',
  'CCTV',
  'Elevator',
  'Water Treatment Plant',
];

const FEATURE_SUGGESTIONS = ['Fitted Kitchen', 'Air Conditioning', 'Balcony', 'Walk-in Closet', 'Furnished'];

const PropertyForm = ({ initialValues, onSubmit, submitting, submitLabel = 'Submit' }) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      country: UNITED_STATES,
      currency: 'USD',
      areaUnit: 'sq ft',
      rentPeriod: 'monthly',
      ...initialValues,
    },
  });

  const [amenities, setAmenities] = useState(initialValues?.amenities || []);
  const [features, setFeatures] = useState(initialValues?.features || []);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState(initialValues?.images || []);
  const [removedImageIds, setRemovedImageIds] = useState([]);
  const country = watch('country', UNITED_STATES);
  const listingType = watch('listingType');
  const isUS = isUnitedStates(country);
  const lastCurrency = useRef(String(initialValues?.currency || 'USD').toUpperCase());
  const lastAreaUnit = useRef(String(initialValues?.areaUnit || 'sq ft'));
  const lastRentPeriod = useRef(String(initialValues?.rentPeriod || 'monthly'));
  const countryRegistration = register('country', { required: 'Country is required' });
  const currencyRegistration = register('currency', {
    required: 'Currency code is required',
    pattern: { value: /^[A-Za-z]{3}$/, message: 'Enter a 3-letter currency code' },
    validate: (value) => !isUnitedStates(country) || value.toUpperCase() === 'USD' || 'US listings must use USD',
  });
  const areaUnitRegistration = register('areaUnit', { required: 'Area unit is required' });
  const rentPeriodRegistration = register('rentPeriod', { required: 'Rent period is required' });

  const handleRemoveExisting = (imageId) => {
    setExistingImages((prev) => prev.filter((img) => img._id !== imageId));
    setRemovedImageIds((prev) => [...prev, imageId]);
  };

  const submitForm = (data) => {
    const formData = new FormData();
    if (isUnitedStates(data.country) && data.listingType === 'rent') data.rentPeriod = 'monthly';
    data.country = String(data.country || '').trim();
    data.currency = String(data.currency || '').toUpperCase();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') formData.append(key, value);
    });
    formData.append('amenities', JSON.stringify(amenities));
    formData.append('features', JSON.stringify(features));
    files.forEach((file) => formData.append('images', file));
    removedImageIds.forEach((id) => formData.append('removedImageIds', id));

    onSubmit(formData, { hasImages: files.length > 0 || existingImages.length > 0 });
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-8">
      <section className="card space-y-4 p-6">
        <h2 className="text-base font-semibold text-navy-900">Basic Information</h2>
        <Input
          label="Property Title"
          id="title"
          placeholder="e.g. Modern 3 Bedroom Apartment"
          error={errors.title?.message}
          {...register('title', { required: 'Title is required' })}
        />
        <Textarea
          label="Description"
          id="description"
          placeholder="Describe the property in detail..."
          error={errors.description?.message}
          {...register('description', { required: 'Description is required', minLength: { value: 20, message: 'Description is too short' } })}
        />
        <p className="text-xs text-slate-500">
          Describe the property and its features. Do not state preferences or exclusions based on protected characteristics.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={`Price (${isUS ? 'USD' : watch('currency') || 'currency code'})`}
            id="price"
            type="number"
            min="0"
            error={errors.price?.message}
            {...register('price', { required: 'Price is required', min: { value: 1, message: 'Enter a valid price' } })}
          />
          <Select
            label="Property Type"
            id="propertyType"
            options={PROPERTY_TYPES}
            placeholder="Select type"
            error={errors.propertyType?.message}
            {...register('propertyType', { required: 'Property type is required' })}
          />
          <Select
            label="Listing Type"
            id="listingType"
            options={LISTING_TYPES}
            placeholder="Sale or Rent"
            error={errors.listingType?.message}
            {...register('listingType', { required: 'Listing type is required' })}
          />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-base font-semibold text-navy-900">Location</h2>
        <Input
          label="Address"
          id="address"
          error={errors.address?.message}
          {...register('address', { required: 'Address is required' })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="City"
            id="city"
            error={errors.city?.message}
            {...register('city', { required: 'City is required' })}
          />
          {isUS ? (
            <Select
              label="State"
              id="state"
              options={US_STATES}
              placeholder="Select state"
              error={errors.state?.message}
              {...register('state', { required: 'State is required' })}
            />
          ) : (
            <Input
              label="State / Region"
              id="state"
              error={errors.state?.message}
              {...register('state', { required: 'State or region is required' })}
            />
          )}
          <Input
            label="Country"
            id="country"
            placeholder="United States"
            error={errors.country?.message}
            {...countryRegistration}
            onChange={(event) => {
              countryRegistration.onChange(event);
              const nextCountry = event.target.value;
              setValue('state', '');
              setValue('postalCode', '');
              if (!initialValues) {
                setValue('price', '');
                if (isUnitedStates(nextCountry)) {
                  setValue('currency', 'USD');
                  setValue('areaUnit', 'sq ft');
                  setValue('rentPeriod', 'monthly');
                  lastAreaUnit.current = 'sq ft';
                  lastRentPeriod.current = 'monthly';
                } else {
                  setValue('currency', '');
                  setValue('areaUnit', '');
                  setValue('area', '');
                  setValue('rentPeriod', '');
                }
              } else if (
                isUnitedStates(nextCountry) &&
                listingType === 'rent' &&
                lastRentPeriod.current !== 'monthly'
              ) {
                setValue('rentPeriod', 'monthly');
                setValue('price', '');
                lastRentPeriod.current = 'monthly';
              }
            }}
          />
          <Input
            label={isUS ? 'ZIP Code' : 'Postal Code'}
            id="postalCode"
            placeholder={isUS ? '12345 or 12345-6789' : ''}
            error={errors.postalCode?.message}
            {...register('postalCode', {
              required: 'ZIP or postal code is required',
              validate: (value) =>
                !isUnitedStates(country) || /^\d{5}(?:-\d{4})?$/.test(value) || 'Enter a valid US ZIP code',
            })}
          />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-base font-semibold text-navy-900">Property Details</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Input label="Bedrooms" id="bedrooms" type="number" min="0" {...register('bedrooms')} />
          <Input label="Bathrooms" id="bathrooms" type="number" min="0" {...register('bathrooms')} />
          <Input label="Parking Spaces" id="parkingSpaces" type="number" min="0" {...register('parkingSpaces')} />
          <Input
            label={`Area (${watch('areaUnit') || (isUS ? 'sq ft' : 'sqm')})`}
            id="area"
            type="number"
            min="0"
            error={errors.area?.message}
            {...register('area', { required: 'Area is required' })}
          />
          <Select
            label="Area Unit"
            id="areaUnit"
            options={[
              { value: 'sq ft', label: 'Square feet (sq ft)' },
              { value: 'sqm', label: 'Square meters (sqm)' },
            ]}
            placeholder="Select area unit"
            error={errors.areaUnit?.message}
            {...areaUnitRegistration}
            onChange={(event) => {
              areaUnitRegistration.onChange(event);
              const nextAreaUnit = event.target.value;
              if (nextAreaUnit !== lastAreaUnit.current) {
                setValue('area', '');
                lastAreaUnit.current = nextAreaUnit;
              }
            }}
          />
          <Input label="Year Built" id="yearBuilt" type="number" min="1900" {...register('yearBuilt')} />
          <Input
            label="Currency (ISO code)"
            id="currency"
            maxLength="3"
            placeholder={isUS ? 'USD' : 'e.g. CAD'}
            className="uppercase"
            readOnly={isUS && String(watch('currency') || '').toUpperCase() === 'USD'}
            error={errors.currency?.message}
            {...currencyRegistration}
            onChange={(event) => {
              currencyRegistration.onChange(event);
              const nextCurrency = event.target.value.toUpperCase();
              if (nextCurrency !== lastCurrency.current) {
                setValue('price', '');
                lastCurrency.current = nextCurrency;
              }
            }}
          />
          {listingType === 'rent' && (
            <Select
              label="Rent Period"
              id="rentPeriod"
              placeholder="Select rent period"
              options={isUS
                ? [{ value: 'monthly', label: 'Per month' }]
                : [
                    { value: 'monthly', label: 'Per month' },
                    { value: 'yearly', label: 'Per year' },
                  ]}
              error={errors.rentPeriod?.message}
              {...rentPeriodRegistration}
              onChange={(event) => {
                rentPeriodRegistration.onChange(event);
                const nextRentPeriod = event.target.value;
                if (nextRentPeriod !== lastRentPeriod.current) {
                  setValue('price', '');
                  lastRentPeriod.current = nextRentPeriod;
                }
              }}
            />
          )}
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-base font-semibold text-navy-900">Amenities & Features</h2>
        <TagInput label="Amenities" tags={amenities} onChange={setAmenities} suggestions={AMENITY_SUGGESTIONS} />
        <TagInput label="Features" tags={features} onChange={setFeatures} suggestions={FEATURE_SUGGESTIONS} />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-base font-semibold text-navy-900">Property Images</h2>
        <ImageUploader
          files={files}
          onFilesChange={setFiles}
          existingImages={existingImages}
          onRemoveExisting={handleRemoveExisting}
        />
      </section>

      <Button type="submit" loading={submitting} className="w-full sm:w-auto">
        {submitLabel}
      </Button>
    </form>
  );
};

export default PropertyForm;
