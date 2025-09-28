using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectK.Models
{
    public class UserRoles
    {
        [Key, Column(Order = 0)]
        [ForeignKey("Users")]
        public string UserId { get; set; } = string.Empty;

        [Key, Column(Order = 1)]
        [ForeignKey("Roles")]
        public string RoleId { get; set; } = string.Empty;

        public virtual Users? User { get; set; }
        public virtual Roles? Role { get; set; }
    }
}
