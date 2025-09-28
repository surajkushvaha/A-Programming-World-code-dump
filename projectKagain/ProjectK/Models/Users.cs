using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectK.Models
{
    public class Users
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        private string _username = string.Empty;

        [Required]
        public string Username
        {
            get => _username;
            set => _username = value?.Trim() ?? string.Empty;
        }

        private string _email = string.Empty;

        [Required]
        public string Email
        {
            get => _email;
            set => _email = value?.ToLower().Trim() ?? string.Empty;
        }

        [Required]
        public string Password { get; set; } = string.Empty;

        public string? PhoneNumber { get; set; } 
        public DateTime? DateOfBirth { get; set; } 
        public string? Address { get; set; } 
        public string? FullName { get; set; }
        public string? Gender { get; set; }
        public string? Nationality { get; set; }
        public string? Bio { get; set; }
        public string? AvatarUrl { get; set; } 
        public string? BackgroundImage { get; set; } 
        public string? CoverImage { get; set; } 
        public string? Languages { get; set; } 
        public string? isTwoFactor { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public virtual ICollection<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
        public virtual ICollection<SharedAccess> SharedAccesses { get; set; } = new List<SharedAccess>();
        public virtual ICollection<EntitySystem> OwnedEntities { get; set; } = new List<EntitySystem>();
    }
}
